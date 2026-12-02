/**
 * Content for /activism. The coverage links document the march and Calum’s speech.
 */

export interface Coverage {
  kind: 'Article' | 'Video' | 'Encyclopedia';
  title: string;
  outlet: string;
  /** e.g. "Mar 24, 2018" */
  date?: string;
  url: string;
}

export const ACTIVISM = {
  title: 'Enough is Enough',
  cause: 'Gun safety',
  intro:
    'On March 24, 2018, Portland students led a march for gun safety from the North Park Blocks to Pioneer Courthouse Square. It was part of the national March for Our Lives.',
  role: {
    title: 'Student organizer · March for Our Lives Portland',
    detail: 'While at Sunset High School, Calum helped organize the march, coordinating logistics, community outreach, and press. He opened the speeches at Pioneer Courthouse Square.',
  },
  quote: {
    text: 'If you do not value us and our right to live, we will vote you out because enough is enough!',
    by: 'Calum Nguyen, Pioneer Courthouse Square',
    videoUrl:
      'https://www.kgw.com/video/news/enough-is-enough-student-organizer-gives-speech-at-march-for-our-lives-rally/283-8046148',
  },
  facts: [
    { label: 'Date', value: 'March 24, 2018' },
    { label: 'Where', value: 'Portland, Oregon' },
    { label: 'Turnout', value: 'About 12,000 (police estimate)' },
  ],
  coverage: [
    {
      kind: 'Video',
      title: '‘Enough is enough’: Student organizer gives speech at March for Our Lives rally',
      outlet: 'KGW',
      date: 'Mar 24, 2018',
      url: 'https://www.kgw.com/video/news/enough-is-enough-student-organizer-gives-speech-at-march-for-our-lives-rally/283-8046148',
    },
    {
      kind: 'Article',
      title: '‘Enough is enough’: Thousands take to the streets for Portland March for Our Lives',
      outlet: 'KGW',
      date: 'Mar 24, 2018',
      url: 'https://www.kgw.com/article/news/politics/enough-is-enough-thousands-take-to-the-streets-for-portland-march-for-our-lives/283-531208959',
    },
    {
      kind: 'Article',
      title: '‘We’re coming for you’: Students call out lawmakers during March for Our Lives speeches',
      outlet: 'KGW',
      date: 'Mar 24, 2018',
      url: 'https://www.kgw.com/article/news/politics/were-coming-for-you-students-call-out-lawmakers-during-march-for-our-lives-speeches/283-531835571',
    },
    {
      kind: 'Encyclopedia',
      title: 'March for Our Lives Portland',
      outlet: 'Wikipedia',
      url: 'https://en.wikipedia.org/wiki/March_for_Our_Lives_Portland',
    },
  ] as Coverage[],
};

/** General background on the national movement. */
export const MOVEMENT = {
  name: 'March for Our Lives',
  summary:
    'March for Our Lives is a youth-led movement for gun safety, started by students after the 2018 school shooting in Parkland, Florida. On March 24, 2018, marches were held in Washington, D.C. and in hundreds of cities around the world.',
  links: [
    { label: 'marchforourlives.org', url: 'https://marchforourlives.org' },
    { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/March_for_Our_Lives' },
  ],
};
