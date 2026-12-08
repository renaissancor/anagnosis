/** /language/: the language taxonomy, with the polities that ruled in each language. */
renderTaxonomyPage({
  type: 'language',
  heading: 'Language',
  what: 'The list of languages',
  polityValue: p => p.cultural_language,
  subName: 'sub-branches',
  directKey: 'language of rule for',
});
