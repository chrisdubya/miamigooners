import babelParser from '@babel/eslint-parser'
import next from '@next/eslint-plugin-next'

export default [
  next.configs['core-web-vitals'],
  ...['ts', 'tsx'].map((extension) => ({
    files: [`**/*.${extension}`],
    languageOptions: {
      parser: babelParser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          parserOpts: {plugins: extension === 'tsx' ? ['typescript', 'jsx'] : ['typescript']},
        },
      },
    },
  })),
]
