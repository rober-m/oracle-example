# Aplicación de Oracle usando Tx3

## Enviar fondos a la wallet de MeshJS

- Usar `trix invoke`
- Seleccionar `send-to-mesh-wallet`
- Seleccionar address y pegar la address que aparece usando la función `showMeshWallet` en el script de MeshJS
- Seleccionar a alice como sender y seleccionarla para firmar la transacción

## Crear los Script References

- Copiar la dirección de Alice en las partes comentadas del script de MeshJS
- Copiar la dirección de Carol en las partes comentadas del script de MeshJS
- Llamar a la función `createScriptReferences` del script de MeshJS

# Minar el NFT

- Copiar la PolicyId del resultado de ejecutar `createScriptReferences` y pegarlo en la parte superior del archivo `main.tx3`
- usar `trix invoke`
- Seleccionar `mint_nft`
- Seleccionar alice como `minter`
- Buscar el utxo que contiene el script reference para minar en la dirección de carol y usarlo como `minting_contract_ref` es el que contiene el índice 1

## Mandar el NFT al Oracle

- Correr `trix invoke`
- Seleccionar `send_to_oracle`
- Seleccionar a Alice como operadora
- En oracle seleccionar custom address
- Buscar la dirección del Oracle de cuando se ejecutó la función `createScriptReferences` del script de MeshJS y pegarla como address del Oracle
- Seleccionar un rate
- Firmar la transacción con Alice

## Actualizar el Oracle

- Correr `trix invoke`
- Seleccionar `update`
- Seleccionar un nuevo rate
- Seleccionar el actual UTxO del Oracle que está en el explorador
- Seleccionar a Alice como `operator`
- Seleccionar `custom address` como oracle
- Pegar la dirección del Oracle
- Buscar y pegar el UTxO que contiene el Script Reference en la dirección de Carol

## Eliminar el Oracle

- Correr `trix invoke`
- Seleccionar `delete`
- Seleccionar el actual UTxO del Oracle que está en el explorador
- Seleccionar a Alice como operador
- Buscar y pegar el UTxO que contiene el Script Reference en la dirección de Carol
- Seleccionar cualquier dirección que es a donde se enviarán todos los fondos incluyendo el NFT