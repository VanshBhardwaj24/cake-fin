module.exports = {
  webpack: {
    alias: {
      // Route any ESM subpath import to the package root, which resolves to CJS via "require" condition
      'aptos/dist/index.mjs': require.resolve('aptos'),
      // Use the package root so Node's exports map chooses the CJS entry for require()
      aptos: require.resolve('aptos'),
    },
    configure: (webpackConfig) => {
      // Remove source-map-loader from applying to node_modules to silence sourcemap warnings
      if (webpackConfig.module && Array.isArray(webpackConfig.module.rules)) {
        webpackConfig.module.rules.forEach((rule) => {
          if (rule.oneOf && Array.isArray(rule.oneOf)) {
            rule.oneOf.forEach((one) => {
              if (one.use) {
                const uses = Array.isArray(one.use) ? one.use : [one.use];
                uses.forEach((u) => {
                  if (
                    u && u.loader && typeof u.loader === 'string' &&
                    u.loader.includes('source-map-loader')
                  ) {
                    u.exclude = /node_modules/;
                  }
                });
              }
            });
          }
        });
      }
      return webpackConfig;
    },
  },
};


