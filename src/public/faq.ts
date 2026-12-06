// Frequently asked questions (teacher, 2026-10-25; 2026-10-31: AI search
// tools read FAQs, so each question is positive and each answer a plain,
// self-contained fact that names Gamify). Nobody has asked yet, so
// Claudia wrote the questions each buyer and user would ask, answered the way
// Kayden answers. Value before price, plain words, no other brand names, no
// em dashes. Prices appear only on these teacher-facing public pages.

export type FaqGroup = 'schools' | 'teachers' | 'students' | 'homeschool';
export interface Faq { q: string; a: string }

export const FAQ_GROUPS: FaqGroup[] = ['teachers', 'schools', 'homeschool', 'students'];

export const FAQS: Record<FaqGroup, Faq[]> = {
  schools: [
    { q: 'What does a school plan include, and what does it cost?', a: 'Every teacher gets Pro: all games, unlimited classes and students, unlimited theme creations, full report history and early access to new games. Schools save 10% from 5 teachers, 20% from 10 and 30% from 25. Ask for a quote on the Pricing page and it arrives by email as a PDF, no sales call needed.' },
    { q: 'Can we pay with a purchase order?', a: 'Yes. School plans are yearly and prepaid, and purchase orders are welcome with net 30 terms. Send your quote to your business office and we invoice you.' },
    { q: 'Will you sign our student data privacy agreement?', a: 'Yes. Send your district or state agreement with your quote request or through the Tell Gamify button, and we sign it.' },
    { q: 'What student data does Gamify collect?', a: 'Only what a classroom game needs: a first name or nickname, a sign-in picture and which class the student is in (Plus, Pro and Homeschool), and their answers in games. On Free there is no student list at all, and nothing is saved after today. No student emails, birthdays, addresses, photos or location. No ads, no trackers, and nothing is ever sold.' },
    { q: 'Who owns the data?', a: 'Your school and your teachers do. Teachers can download every class, set and report at any time, and deleting a class deletes its students and their results.' },
    { q: 'How does Gamify handle student privacy laws?', a: 'Gamify is built around them: the minimum data, used only to run the classroom, under the school\'s direction, never for advertising. Our Privacy page and the agreement we sign spell out the details.' },
    { q: 'Is Gamify accessible?', a: 'Gamify is built to meet WCAG 2.1 level AA, and we can send our accessibility conformance report. Read-aloud, calm mode, text size, high contrast, extra tries and every other accessibility feature are free on every plan, never an upgrade.' },
    { q: 'What devices and browsers does it work on?', a: 'iPads, Chromebooks, Windows and Mac laptops, and classroom smart boards, in a current web browser. Nothing to install. Game screens size themselves to fit with no scrolling.' },
    { q: 'What does our IT team need to do?', a: 'Usually nothing. If your filter blocks new sites, the For school IT page lists the few addresses to allow.' },
    { q: 'Does it work with our class rosters and learning platform?', a: 'Teachers paste a class list in seconds, and students join a game with a game code or a link that works in any learning platform. Sign-in through school rostering services is on our plan.' },
    { q: 'Can we try it before buying for the whole school?', a: 'Yes. Any teacher can start free today, teachers can join the beta test, or you can start with a few teachers and add more when it proves itself. Seats added later get the same discount.' },
    { q: 'How long does it take teachers to learn?', a: 'Most teachers have a class playing within their first ten minutes: five Get Started steps, a ready-made library of question sets, and a Help page. School plans include a free online kickoff for your teachers.' },
    { q: 'Is there research behind it?', a: 'Yes. Every move in Gamify is a practice question, and studies found practice questions help students remember. Our Research page explains what studies found, in plain words, with links to each study and honest notes on what they do not show.' },
    { q: 'What happens to our work if our subscription changes?', a: 'Everything stays safe. Teachers move to the Gamify Free plan and nothing is deleted; classes and question sets beyond the Free limits stay readable and come back in full with a renewal.' },
  ],
  teachers: [
    { q: 'What is the difference between Live, Share and Solo?', a: 'Live is the whole group at once: each student plays on their own device while one screen everyone can see (a TV, an interactive whiteboard, or a computer or iPad turned to the class) shows the lobby and the class goal. Share is many students on one screen, great for whiteboards, one computer, small group centers, intervention groups and video calls. Solo is each student at their own pace, for homework, quiet work time, one-on-one sessions and WIN or intervention blocks.' },
    { q: 'Can I use Gamify on a video call?', a: 'Yes. Share games run on one device, so share your screen with sound and students either take control or call out their moves. Turn on Number the spots in the game settings so every choice has a number, like Bowling\'s aim zones and Game Show\'s cards.' },
    { q: 'Is Gamify only for classroom teachers?', a: 'No. Tutors, reading and math interventionists, speech-language pathologists, special educators, English learner teachers, librarians, counselors and homeschool families all use it with their own question sets, in person or on a video call.' },
    { q: 'What does the Gamify Free plan include?', a: 'The Gamify Free plan is free forever: every game, every theme, every public question set, one Game Show theme you design and every accessibility feature. Students type a first name to play. It needs no credit card.' },
    { q: 'What do Plus and Pro add?', a: 'Plus unlocks every game, a theme your class designs for each game, 3 classes of up to 60 students and unlimited question sets, for $8 a month, or $6.40 a month on a yearly plan. Pro removes every limit and adds early access to new games and unlimited theme creations per game, for $15 a month, or $12 a month on a yearly plan.' },
    { q: 'How long does it take to get started?', a: 'About five minutes: make a class, paste your class list, pick a ready-made set or write your own, then share a game code. The Get Started steps walk you through it.' },
    { q: 'Does Gamify give points for answering fastest?', a: 'No. In every Gamify game a right answer counts the same whether it takes five seconds or fifty, so careful readers and students who need more time are never punished for thinking. Timers are optional, and calm mode can turn them off.' },
    { q: 'Do I have to write my own questions?', a: 'You can, and that is where Gamify shines, but you do not have to. Start from the ready-made library, copy a set and edit it, or upload a spreadsheet.' },
    { q: 'Can I bring questions from a spreadsheet?', a: 'Yes. Upload a CSV with the question, up to four answers and the number of the right answer. You can also download any set as a CSV or copy it into a new Google Sheet.' },
    { q: 'How do my students get in?', a: 'Tap Play on a question set (or open Create an Activity) to make a game code or link. Students type the code on the join page and tap their name and picture; the code opens that one game. No PINs, student emails or passwords. On Free, students type their name or get a random one instead.' },
    { q: 'Can my class play on one screen?', a: 'Yes. Gamify Share games like Game Show and Bowling run on one projector or smart board, with up to 10 teams, the class against the computer, or the class against you.' },
    { q: 'Can my school pay instead of me?', a: 'Yes. Make a school quote on the Pricing page in about a minute and forward it to your principal. Purchase orders are welcome.' },
    { q: 'Does it work for students who cannot read yet?', a: 'Yes. Every question can be read aloud, answers can have pictures, students sign in with pictures, and a read-first pause gives everyone time before answering.' },
    { q: 'Does Gamify work for older students?', a: 'Yes. Gamify works from pre-K to adult learners. Themes can look grown-up or playful, the Game Show category grid suits unit reviews, and older students enjoy designing their own themes.' },
    { q: 'Can my class design a theme?', a: 'Yes. Create it physically with any materials (paint, collage, clay, scrapbook paper, found objects or nature) and take photos, or design it digitally at the exact sizes, then upload. Every theme is credited to your class, never to a student by name.' },
    { q: 'What reports do I get?', a: 'Every answer lands in Reports: by student, question, set, game, day or team, with the most common wrong answer, accuracy and accuracy on first try, and a CSV download.' },
    { q: 'Does it support accommodations?', a: 'Yes, set per student: read-aloud, read-first time, number of tries, tools such as a calculator and times table, calm mode and text settings.' },
    { q: 'Can I change or cancel my plan at any time?', a: 'Yes. Teachers can change plans at any time; an account that leaves a paid plan moves to Free and keeps everything it made.' },
  ],
  homeschool: [
    { q: 'Can I use Gamify for homeschooling?', a: 'Yes. Your family is your class: add each child with their own picture and supports, and play together on one screen or one at a time.' },
    { q: 'Which plan should my family use?', a: 'Start on Free: one class (your family, up to 30), your own questions in any subject, and every accessibility feature, forever. Plus adds every game and a theme your children design for each one, for $8 a month, or $6.40 a month on a yearly plan.' },
    { q: 'I teach several ages at once. Does that work?', a: 'Yes. Start each child\'s Solo game with the question set that fits them, so a six-year-old practices letters while a twelve-year-old reviews fractions. For family game time, play a Share game together as one team against the computer.' },
    { q: 'Will it fit my curriculum?', a: 'Yes, because you write or import the questions. Any subject, any approach, any faith or none. The ready-made library is there when you want a quick start.' },
    { q: 'Can it help with my state\'s record keeping?', a: 'Reports show what each child practiced and how they did, by subject, set and day, ready to print or download for a portfolio.' },
    { q: 'Do I need a school email?', a: 'No. Any email works for the parent account, and your children never need one.' },
    { q: 'Our co-op wants to use it. Is there a group price?', a: 'Yes. Five or more families buy like a school: Pro for each parent-teacher with 10 to 30% off. Make a quote on the Pricing page.' },
    { q: 'How does Gamify keep screen time healthy?', a: 'Gamify games are short, every turn is a practice question, and Share games bring the whole family around one screen together. Calm mode turns down motion and sound.' },
    { q: 'Can adults learn with it too?', a: 'Yes. Gamify works from pre-K to adult learners, and themes can look as grown-up as you like.' },
  ],
  students: [
    { q: 'Do I need an account or an email?', a: 'No. Your teacher adds you to the class. You tap your name and your two secret pictures to sign in.' },
    { q: 'How do I get help signing in?', a: 'Your teacher can see your sign-in pictures and change them any time.' },
    { q: 'Can I play at home?', a: 'Yes, if your teacher shares a game code or a link. Type the code on the join page.' },
    { q: 'What happens when I get an answer wrong?', a: 'You try again or see the right answer, and the game keeps going. Gamify has no game over, and Review at the end helps you learn the ones you missed.' },
    { q: 'Can a question be read to me?', a: 'Yes. Tap Listen on any question.' },
    { q: 'Can I make the game look the way I want?', a: 'Yes, with your class. Your teacher can let your class design a theme with your own drawings, and you can pick the theme before each game.' },
    { q: 'Can I change the sound, the colors or the size of the words?', a: 'Yes. Tap the gear in any game for sound, motion, calm mode, text size and more.' },
    { q: 'Parents: what does Gamify know about my child?', a: 'Only a first name or nickname, sign-in pictures, their class and their answers in games. No emails, no photos, no location, and no one outside the class can see it.' },
    { q: 'Parents: is Gamify ad-free for children?', a: 'Yes. Gamify student screens are ad-free and tracker-free, with no prices and no buying, on every plan.' },
    { q: 'Parents: how does Gamify keep children safe?', a: 'Gamify has no chat and no open spaces. Students see only the game their teacher shared with them.' },
  ],
};
