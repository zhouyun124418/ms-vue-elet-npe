module.exports = {
  extends: ['stylelint-config-standard', 'stylelint-config-recess-order'],
  plugins: ['stylelint-order'],
  customSyntax: 'postcss-less',
  overrides: [
    {
      files: ['**/*.vue'],
      customSyntax: 'postcss-html'
    }
  ],
  rules: {
    'no-descending-specificity': null,
    'no-empty-source': null,
    'font-family-no-missing-generic-family-keyword': null,
    'unit-no-unknown': [true, { ignoreUnits: ['rpx'] }],
    'rule-empty-line-before': 'never',
    'alpha-value-notation': 'number',
    'color-function-notation': 'legacy',
    'import-notation': 'string',
    'media-feature-range-notation': 'prefix',
    'selector-type-no-unknown': null,
    'selector-class-pattern': null,
    'at-rule-no-unknown': null,
    'custom-property-pattern': null,
    'selector-pseudo-element-no-unknown': null,
    'declaration-block-no-redundant-longhand-properties': null
  }
}
