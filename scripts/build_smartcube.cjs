const path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'..');
const esbuild=require(require.resolve('esbuild',{paths:[process.env.NYRA_BUILD_MODULES||path.join(root,'vendor-source/smartcube/node_modules')]}));
esbuild.buildSync({entryPoints:[path.join(root,'vendor-source/smartcube/index.ts')],bundle:true,format:'iife',globalName:'GanProtocol',platform:'browser',target:'es2020',outfile:path.join(root,'web/vendor/gan-protocol.js'),nodePaths:[process.env.NYRA_BUILD_MODULES||path.join(root,'vendor-source/smartcube/node_modules')],legalComments:'eof',minify:true});
console.log('Bundled offline GAN protocol implementation.');
