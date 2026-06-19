import { generateKeyPairSync } from 'crypto';

/**
 * Script para generar un par de llaves Ed25519 para PASETO V4 Public.
 * Puedes ejecutar este script con: npx ts-node scripts/generate-paseto-keys.ts
 */
function generatePasetoKeys() {
    console.log('---  PASETO HEYS (ED25519) ---\n');

    const { privateKey, publicKey } = generateKeyPairSync('ed25519');

    const privatePem = privateKey.export({ type: 'pkcs8', format: 'pem' });
    const publicPem = publicKey.export({ type: 'spki', format: 'pem' });

    console.log('===== COPIA ESTE VALOR EN TU .env PARA [PASETO_PRIVATE_KEY] =====');
    console.log(privatePem);

    console.log('\n===== COPIA ESTE VALOR EN TU .env PARA [PASETO_PUBLIC_KEY] =====');
    console.log(publicPem);

    console.log('================================================================');
    console.log('\nTIP: Asegúrate de envolver los valores en comillas dobles "" en tu archivo .env');
}

generatePasetoKeys();
