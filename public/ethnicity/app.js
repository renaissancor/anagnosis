/** /ethnicity/: the peoples taxonomy, with the polities each people ruled. */
renderTaxonomyPage({
  type: 'ethnicity',
  heading: 'Peoples',
  what: 'The list of peoples',
  polityValue: p => p.ruling_ethnicity,
  subName: 'sub-groups',
  directKey: 'ruling people of',
});
