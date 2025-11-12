import {
  applyParamsToScript,
  deserializeAddress,
  mConStr0,
  MeshTxBuilder,
  MeshWallet,
  PlutusScript,
  resolveScriptHash,
  serializePlutusScript,
  U5CProvider,
} from "@meshsdk/core";

import mnemonics from "./mnemonics.json";

const dolosProvider = new U5CProvider({
  url: "http://localhost:5164",
});

const oracleCode =
  "590480010100229800aba2aba1aba0aab9faab9eaab9dab9a488888896600264653001300800198041804800cdc3a400530080024888966002600460106ea800e264664530011323259800980198069baa009899192cc004c014c03cdd5000c4cc8966002601730013756600c60246ea8c018c048dd50014dd7180a98091baa301530123754031375c600c60246ea8c054c048dd500c20028992cc004c030c048dd5000c4cc88c96600260340031325980098084c004dd59805980b9baa0019bae301a301737546034602e6ea80766eb8c02cc05cdd5180d180b9baa01d401915980080544c8c966002601c00314a11598009809000c4c8c966002602060346ea8006264b30013011301b3754003132598009810800c4c9289bad30200018b203c301c3754003164068603c60366ea80062c80c8cc8966002602a60366ea80062646600200200644b30010018a6103d87a80008992cc006600266ebc00530103d87a8000a50a51407510018998018019811801203a325980099b8748010c078dd5000c4c96600266e3cdca1bb30010078980919811000a5eb822980103d87a800040786044603e6ea80062980103d87a800040746014603c6ea8c08400501f4400501a1980e00225eb80c8c8cc004004dd5980f9810181018101810181018101810181018101810180e1baa0142259800800c00e2646644b30013372200e00515980099b8f0070028980919811000a5eb8200c80f226600a00a604800880f0dd7180e800980f0009810000a03c14c103d87a8000375c603860326ea800a264944dd6980e180c9baa002405c80b8c05cdd50009801980b9baa0018a504055164054603200316405c64660020026eb0c008c058dd5007112cc004006297ae0899912cc004c966002602660326ea8006266e3c01cdd7180e980d1baa0018a504060603860326ea8c070c064dd500144cc06c008cc01001000626600800800280b8c068004c06c0050181bae3016301337540024602e60306030003164044602a60246ea8c054c048dd5180318091baa0028b20203013301037540024446466446600400400244b3001001801c4c8cc896600266e4401c00a2b30013371e00e0051001803202e899802802980e802202e375c602c0026eb4c05c004c064005017191919800800803112cc00400600713233225980099b910090028acc004cdc78048014400600c80c226600a00a603c00880c0dd7180b8009bab3018001301a0014060297adef6c601480022c8070c8cc004004dd6180998081baa0082259800800c530103d87a80008992cc004cdd7980a98091baa001008898021980a000a5eb82266006006602c0048080c0500050121ba54800220028060c8cc88cc008008004896600200314a115980099b8f375c602600200714a3133002002301400140388088dd618089809180918091809180918091809180918071baa006375c6002601a6ea804c8c040c04400660166ea801e601e60200069112cc004c01000a2b3001300f37540150038b20208acc004c02000a2b3001300f37540150038b20208b201a4034300d001370e900018049baa0038b200e180400098019baa0088a4d1365640041";

const nftCode =
  "5901120101002229800aba2aba1aab9faab9eaab9dab9a9bae002488888896600264646644b30013370e900018039baa00189991192cc004c038006264b300132330010013758601e00844b30010018a508acc004cdd7980818071baa30100010148a518998010011808800a018403d15980099b8748008dd69806000c4cdc79bae300b0010098a50402914a08050c0340062c8060c8c8cc004004dd598071807980798079807801912cc00400600713233225980099b910080028acc004cdc78040014400600c807226600a00a60260088070dd718068009bab300e001300f0014038297adef6c60375c601460106ea8004c020dd51805002459006180400098041804800980400098021baa0088a4d1365640081";

async function showMeshWalletAddress() {
  const wallet = getWallet();
  console.log(await wallet.getChangeAddress());
}

async function createScriptReferences() {
  const wallet1 = getWallet();

  const utxos2 = await dolosProvider.fetchAddressUTxOs(
    await wallet1.getChangeAddress(),
  );
  console.log(await wallet1.getChangeAddress());
  console.log(utxos2);

  const aliceUtxo = await dolosProvider.fetchAddressUTxOs(
    "addr_test1vqn7k6gfllvhauxkzw478ds2f9axmu4qw78pm86dtyd40yqg2w3rq", // Wallet de Alice ----verificar que es la misma en el explorer
  );
  console.log(aliceUtxo);
  if (aliceUtxo.length < 0) return;

  const changePKH = deserializeAddress(
    "addr_test1vqn7k6gfllvhauxkzw478ds2f9axmu4qw78pm86dtyd40yqg2w3rq", // Wallet de Alice ----verificar que es la misma en el explorer
  ).pubKeyHash;

  // Minting Policy
  const nftWithParams = applyParamsToScript(
    nftCode,

    [
      mConStr0([aliceUtxo[0].input.txHash, aliceUtxo[0].input.outputIndex]),
      "token",
    ],
  );

  const mintingPolicy = resolveScriptHash(nftWithParams, "V3");
  console.log("PolicyId:", mintingPolicy);

  const oracleScript: PlutusScript = {
    code: applyParamsToScript(oracleCode, [
      mConStr0([mConStr0([mintingPolicy, "token"]), changePKH]),
    ]),
    version: "V3",
  };

  const oracleAddress = serializePlutusScript(oracleScript).address;
  console.log("oracle Address:", oracleAddress);

  const txBuilder = new MeshTxBuilder({
    fetcher: dolosProvider,
    submitter: dolosProvider,
  });
  const unsignedTx = await txBuilder
    .changeAddress(await wallet1.getChangeAddress())
    .txOut(
      "addr_test1vqehl04mylrdq4elrlwlnt524lmezxju5s7phtzuu3d23egx0nz57", // Wallet de Carol, verificar que es la misma en el explorer
      [],
    )
    .txOutReferenceScript(oracleScript.code, "V3")
    .txOut(
      "addr_test1vqehl04mylrdq4elrlwlnt524lmezxju5s7phtzuu3d23egx0nz57", // Wallet de Carol, verificar que es la misma en el explorer
      [],
    )
    .txOutReferenceScript(nftWithParams, "V3")
    .selectUtxosFrom(utxos2)
    .complete();

  const signedTx = await wallet1.signTx(unsignedTx);
  const txHash = await wallet1.submitTx(signedTx);
  console.log(txHash);
}

function getProvider() {
  return new U5CProvider({
    url: "http://localhost:5164",
  });
}

function getWallet() {
  return toWallet(mnemonics.mnemonic1);
}

function toWallet(mn: string[]) {
  const blockchainProvider = getProvider();

  return new MeshWallet({
    networkId: 0,
    fetcher: blockchainProvider,
    submitter: blockchainProvider,
    key: {
      type: "mnemonic",
      words: mn,
    },
  });
}

showMeshWalletAddress();
//createScriptReferences();
