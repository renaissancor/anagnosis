/** /religion/: the religion taxonomy, with the polities that held each as state religion. */
renderTaxonomyPage({
  type: 'religion',
  heading: 'Religion',
  what: 'The list of religions',
  polityValue: p => p.ideology?.religion,
  subName: 'branches',
  directKey: n => n.id === 'none' ? 'recorded for' : 'state religion of',
});
