/* ══════════════════════════════════════════════════════
   ANNUAL PROFECTIONS — shared by chart.js (the "your year" card)
   and profection-years.html (the article).
   How it works (Hellenistic technique, Whole Sign houses):
   - At birth you're in a 1st house year. Every birthday, the year
     moves forward one house: age 0 = 1st, age 1 = 2nd ... age 11 = 12th,
     then age 12 starts over at the 1st. So house = (age % 12) + 1.
   - The profected SIGN is your Rising sign moved forward the same
     number of signs. Its traditional ruler is the "lord of the year".
   - The year runs birthday to birthday, not January to December.
   House needs only a birth date. Sign + lord need the Rising sign,
   so those only show when the birth time is known.
   ══════════════════════════════════════════════════════ */

const SIGN_ORDER = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
const SIGN_LABELS = { aries:'Aries', taurus:'Taurus', gemini:'Gemini', cancer:'Cancer', leo:'Leo', virgo:'Virgo', libra:'Libra', scorpio:'Scorpio', sagittarius:'Sagittarius', capricorn:'Capricorn', aquarius:'Aquarius', pisces:'Pisces' };
const SIGN_GLYPHS = { aries:'♈︎', taurus:'♉︎', gemini:'♊︎', cancer:'♋︎', leo:'♌︎', virgo:'♍︎', libra:'♎︎', scorpio:'♏︎', sagittarius:'♐︎', capricorn:'♑︎', aquarius:'♒︎', pisces:'♓︎' };

// traditional rulers only: profections predate Uranus/Neptune/Pluto,
// so Aquarius = Saturn, Pisces = Jupiter, Scorpio = Mars.
const TRAD_RULERS = { aries:'mars', taurus:'venus', gemini:'mercury', cancer:'moon', leo:'sun', virgo:'mercury', libra:'venus', scorpio:'mars', sagittarius:'jupiter', capricorn:'saturn', aquarius:'saturn', pisces:'jupiter' };

const ORDINALS = ['','1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'];

// what it's like when each planet runs your year
const LORD_INFO = {
  sun:     { name:'Sun',     line:'Visibility, confidence, leadership. A year to be seen and to take the lead.' },
  moon:    { name:'Moon',    line:'Feelings, home, the body, daily rhythms. A year that moves in phases, so expect ups and downs.' },
  mercury: { name:'Mercury', line:'Talking, writing, learning, deals and logistics. A busy, idea-heavy year.' },
  venus:   { name:'Venus',   line:'Love, pleasure, beauty, money and getting along. A year that rewards connection.' },
  mars:    { name:'Mars',    line:'Drive, courage, competition, cutting things out. A year with heat, so pick your fights.' },
  jupiter: { name:'Jupiter', line:'Growth, luck, teachers, travel and big-picture belief. A year that says "more", for better and worse.' },
  saturn:  { name:'Saturn',  line:'Structure, commitment, limits, long-game work. A year that rewards discipline and tests shortcuts.' },
};

// one entry per profection year. `ages` is generated below.
const PROFECTION_YEARS = {
  1: { title:'The year of you', color:'fuchsia', short:'Fresh start. Your body, identity and direction take center stage.',
       themes:'Self, body, appearance, health baseline, new beginnings, how you come across.',
       practices:['Start the thing you keep postponing. This is the year it gets your name on it.','Get a health baseline: checkups, sleep, movement you actually like.','Refresh how you show up: style, photos, bio, the first impression you give.','Say no to plans that are really someone else\'s agenda.'],
       watch:'Everything feels personal this year. Not every bump is about you.',
       lordNote:'Your lord of the year is also your chart ruler, so this is a big one.' },
  2: { title:'The money year', color:'teal', short:'Income, resources and self-worth. What you earn and what you\'re worth to yourself.',
       themes:'Money, income, possessions, savings, values, self-worth, what you can build with your own hands.',
       practices:['Raise your rates, ask for the raise, or price the thing properly.','Build a real budget and a savings habit, even a small one.','Audit what you own. Keep what supports you, sell or give away the rest.','Notice where your self-worth is tied to your bank balance.'],
       watch:'Avoid impulse purchases that are really mood purchases.' },
  3: { title:'The message year', color:'amber', short:'Talking, writing, learning and your everyday world. Siblings and neighbors too.',
       themes:'Communication, writing, short trips, siblings, neighbors, local community, classes, daily learning.',
       practices:['Write, post, pitch, publish. Your words carry further this year.','Take a short course or learn one practical skill.','Reconnect with siblings, cousins or neighbors.','Explore your own city like a tourist. Short trips count.'],
       watch:'Lots of chatter. Double-check emails, contracts and car stuff.' },
  4: { title:'The home year', color:'purple', short:'Roots, family and the place you live. Quieter in public, busier behind the door.',
       themes:'Home, family, parents, ancestry, real estate, private life, emotional foundations, endings of chapters.',
       practices:['Home projects: move, renovate, declutter, make it feel like yours.','Spend real time with family, especially parents or elders.','Look at your roots: family history, old patterns, therapy or journaling.','Build your foundation before your next public push.'],
       watch:'Career can feel slower. That\'s the point, not a problem.' },
  5: { title:'The fun year', color:'lime', short:'Creativity, pleasure, romance and kids. A year that wants you to enjoy it.',
       themes:'Creativity, romance, dating, children, play, hobbies, parties, self-expression, risk-taking.',
       practices:['Make something just because you want to, not to sell it.','Date, flirt, plan the trip, throw the party.','Spend time with kids, or with your own inner kid.','Take one creative risk you\'d normally talk yourself out of.'],
       watch:'Pleasure can get expensive. Fun, not reckless.' },
  6: { title:'The routine year', color:'coral', short:'Daily work, health and habits. Less glamour, more maintenance.',
       themes:'Daily routine, work tasks, coworkers, health, illness, stress, pets, service, chores, systems.',
       practices:['Build routines that run on their own: sleep, food, movement, admin.','Book the health appointments you keep skipping.','Fix your workflow: tools, templates, delegation.','Rest before you need to. Traditionally this is a heavier year, so pace yourself.'],
       watch:'Burnout and small health flags. Listen early.' },
  7: { title:'The partnership year', color:'sky', short:'Relationships, one-on-one. Partners, clients, collaborators and rivals.',
       themes:'Marriage, partners, business partnerships, clients, contracts, collaborations, open rivals.',
       practices:['Invest in your closest relationship on purpose: time, honesty, plans.','Put agreements in writing. Contracts, roles, money splits.','Collaborate instead of going solo on a big project.','Notice what other people mirror back to you.'],
       watch:'People take up most of the year. Keep some of it for you.' },
  8: { title:'The deep-end year', color:'violet', short:'Shared money, debt, intimacy and transformation. Things end so others can begin.',
       themes:'Shared resources, debt, taxes, loans, inheritance, insurance, intimacy, crisis, endings, psychology.',
       practices:['Deal with the paperwork: debt, taxes, insurance, a will.','Get clear on money you share with a partner or business.','Do deeper inner work. Therapy, shadow work, honest conversations.','Let something end cleanly instead of dragging it out.'],
       watch:'Traditionally a heavier year. Go slow with big loans and risky bets.' },
  9: { title:'The expansion year', color:'yellow', short:'Travel, study, beliefs and big ideas. Your world gets bigger.',
       themes:'Long-distance travel, higher education, teaching, publishing, philosophy, religion, legal matters, foreign places.',
       practices:['Take the big trip, ideally somewhere that changes your perspective.','Study something seriously: a certification, a degree, a mentor.','Publish or teach what you know.','Revisit what you believe and why.'],
       watch:'Big plans, big promises. Make sure you can follow through.' },
  10: { title:'The career year', color:'cobalt', short:'Career, reputation and public role. The spotlight finds you.',
       themes:'Career, reputation, achievements, promotions, authority, public image, bosses, legacy.',
       practices:['Go for the promotion, the launch, the big client.','Be visible. Show your work and say what you do clearly.','Step into leadership, even informally.','Guard your reputation: what you do this year gets remembered.'],
       watch:'Work can eat everything. Protect home (that\'s your 4th house, directly opposite).' },
  11: { title:'The community year', color:'pink', short:'Friends, networks, allies and goals. Your people open doors.',
       themes:'Friends, groups, networks, community, allies, hopes and goals, benefactors, income from your work.',
       practices:['Network on purpose. Join the club, the group, the community.','Set clear goals for the next few years.','Ask for help and accept it. Benefactors show up this year.','Collaborate with friends on something bigger than you.'],
       watch:'Not every group deserves your time. Choose your people.' },
  12: { title:'The behind-the-scenes year', color:'mint', short:'Rest, retreat and closing loops. The quiet year before a new cycle.',
       themes:'Solitude, rest, retreat, endings, spirituality, the subconscious, hidden things, hospitals and institutions, self-undoing.',
       practices:['Rest more than feels productive. You are recharging for the next cycle.','Close loops: finish, let go, clean up what\'s been hanging.','Build a spiritual or reflective practice: meditation, therapy, dreams, journaling.','Work behind the scenes. Prepare the launch, don\'t force it yet.'],
       watch:'Traditionally the hardest year. Watch self-sabotage and hidden issues, and be gentle with yourself.' },
};
for(let h = 1; h <= 12; h++){
  const ages = [];
  for(let a = h - 1; a <= 96; a += 12) ages.push(a);
  PROFECTION_YEARS[h].ages = ages;
}

// birthDate: 'YYYY-MM-DD'. risingKey: lowercase sign key or null.
// today: optional Date (defaults to now, in the visitor's local time).
function computeProfection(birthDate, risingKey, today){
  const [by, bm, bd] = birthDate.split('-').map(Number);
  const now = today || new Date();
  const ty = now.getFullYear(), tm = now.getMonth() + 1, td = now.getDate();
  let age = ty - by;
  if(tm < bm || (tm === bm && td < bd)) age -= 1;
  if(age < 0) return null;

  const house = (age % 12) + 1;
  const nextHouse = (house % 12) + 1;

  // the profection year runs from the last birthday to the day before the next
  // (Feb 29 birthdays fall back to Feb 28 in non-leap years)
  const bdayIn = (y) => {
    const d = new Date(y, bm - 1, bd);
    return d.getMonth() === bm - 1 ? d : new Date(y, bm - 1, 28);
  };
  const start = bdayIn(by + age);
  const nextStart = bdayIn(by + age + 1);
  const end = new Date(nextStart); end.setDate(end.getDate() - 1);

  let sign = null, lord = null;
  if(risingKey && SIGN_ORDER.includes(risingKey)){
    sign = SIGN_ORDER[(SIGN_ORDER.indexOf(risingKey) + age) % 12];
    lord = TRAD_RULERS[sign];
  }
  return { age, house, nextHouse, start, end, nextStart, sign, lord };
}

function fmtDate(d){ return d.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }); }

window.ASTRO_PROFECTIONS = { SIGN_ORDER, SIGN_LABELS, SIGN_GLYPHS, TRAD_RULERS, ORDINALS, LORD_INFO, PROFECTION_YEARS, computeProfection, fmtDate };
