module.exports = {
  testEnvironment: 'jsdom',
  // same imports as the site: 'core' and 'src/...' come from the tsconfig baseUrl
  moduleDirectories: ['node_modules', '<rootDir>'],
  roots: ['<rootDir>/core', '<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.(ts|tsx)'],
  testPathIgnorePatterns: ['/node_modules/', '/.next/'],
  // Babel only runs here: the site is compiled by SWC, which Next turns off when
  // there is a .babelrc
  transform: {
    '^.+\\.(t|j)sx?$': [
      'babel-jest',
      {
        babelrc: false,
        configFile: false,
        presets: [
          ['next/babel', { 'preset-react': { runtime: 'automatic' } }],
          '@babel/preset-typescript'
        ]
      }
    ]
  },
  // Real CSS Modules scoping isn't needed in jsdom tests, just a stable
  // classname per key so `styles.root` etc. resolve to something.
  moduleNameMapper: {
    '\\.module\\.css$': 'identity-obj-proxy',
    // docs code samples import the package by name: test them against the
    // source, which is there without a build
    '^@bolio-ui/core$': '<rootDir>/core'
  },
  collectCoverageFrom: [
    'core/**/*.{ts,tsx}',
    '!core/**/stories.tsx',
    '!core/**/*.d.ts',
    '!core/**/__tests__/**'
  ],
  setupFilesAfterEnv: ['<rootDir>/.jest/setup.ts']
}
