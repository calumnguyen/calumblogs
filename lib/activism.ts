/**
 * Content for /activism. The coverage links document the march and Calum’s speech.
 */

export interface Coverage {
  kind: 'Article' | 'Video' | 'Encyclopedia';
  title: string;
  outlet: string;
  /** e.g. "Mar 24, 2018" */
  date?: string;
  excerpt?: string;
  url: string;
}

export const ACTIVISM = {
  title: 'Enough is Enough',
  cause: 'Gun safety',
  intro:
    'On March 24, 2018, Portland students led a march for gun safety from the North Park Blocks to Pioneer Courthouse Square. It was part of the national March for Our Lives.',
  role: {
    title: 'Student organizer · March for Our Lives Portland',
    detail: 'While at Sunset High School, Calum helped organize the march, coordinating logistics, community outreach, and press. He gave a speech at Pioneer Courthouse Square.',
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
      kind: 'Article',
      title: '37 Students on Why the March for Our Lives Matters',
      outlet: 'Glamour',
      date: 'Mar 24, 2018',
      url: 'https://www.glamour.com/story/37-students-why-march-matters',
      excerpt: '“This march is really personal to me.”',
    },
    {
      kind: 'Article',
      title: 'Portugal. The Man on playing the Portland rally',
      outlet: 'Willamette Week',
      url: 'https://www.wweek.com/giveguide/2018/11/01/portugal-the-man-wants-to-help-maintain-portlands-community-minded-punk-rock-soul/',
    },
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
      excerpt: 'Identified as a Sunset High School student and rally speaker',
      url: 'https://www.kgw.com/article/news/politics/were-coming-for-you-students-call-out-lawmakers-during-march-for-our-lives-speeches/283-531835571',
    },
    {
      kind: 'Encyclopedia',
      title: 'March for Our Lives Portland',
      outlet: 'Wikipedia',
      excerpt: 'Listed among the local student organizers',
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

export interface EventPhoto {
  src: string;
  width: number;
  height: number;
  caption: string;
}

export const WALKOUT_PHOTOS: EventPhoto[] = [
  { src: "/activism/walkout-arms-for-hugging.webp", width: 1260, height: 825, caption: "Students outside the school holding a sign that reads “Arms are for hugging”" },
  { src: "/activism/walkout-children-are-the-future.webp", width: 1260, height: 824, caption: "A student holds a sign that reads “Guns are for war. Children are for the future”" },
  { src: "/activism/walkout-addressing-students.webp", width: 1260, height: 822, caption: "Calum Nguyen addresses the students gathered outside" },
  { src: "/activism/walkout-no-more-lives.webp", width: 1260, height: 822, caption: "Students hold a sign calling for change before more lives are lost" },
  { src: "/activism/walkout-crowd.webp", width: 1216, height: 824, caption: "A wide view of the walkout crowd and their signs along the street" },
  { src: "/activism/walkout-megaphone.webp", width: 1260, height: 814, caption: "Calum Nguyen speaks into a blue megaphone during the walkout" },
];

export const MARCH_PHOTOS: EventPhoto[] = [
  { src: "/activism/march-plaza-group.webp", width: 1216, height: 880, caption: "Calum Nguyen and a group with a March for Our Lives Portland shirt" },
  { src: "/activism/march-news-interview.webp", width: 1260, height: 816, caption: "A local news crew interviews the student organizers at Pioneer Courthouse Square" },
  { src: "/activism/march-rally-portrait.webp", width: 1084, height: 1440, caption: "Calum Nguyen poses with a guest at the Portland rally" },
  { src: "/activism/march-group-portrait.webp", width: 1200, height: 874, caption: "Student organizers and guests pose together for a group photo" },
  { src: "/activism/march-at-the-lectern.webp", width: 1216, height: 774, caption: "Calum Nguyen speaks at the lectern at Pioneer Courthouse Square" },
  { src: "/activism/march-student-organizers.webp", width: 1201, height: 1440, caption: "Four student organizers gather in their March for Our Lives Portland shirts" },
  { src: "/activism/march-pioneer-square-group.webp", width: 1260, height: 690, caption: "Student organizers and guests together at Pioneer Courthouse Square" },
];
