/*
  EVERYTHING ABOUT YOU LIVES IN THIS FILE.

  Type between the quote marks, save, and refresh the page.
  Only add details you are happy for strangers to read.
  To remove an entry, delete its whole { ... } block.
*/
window.SITE = {
  name: "Aditya Yadav",
  intro: "I'm a young physicist from a village in Madhya Pradesh, India. I steer light, track asteroids, and bring safe water to the place I grew up.",
  credentials: "Regeneron ISEF 2026 Finalist, 2026 Diana Award Recipient and World Science Scholar.",
  // The official badge, shown unaltered beside the line above.
  badge: "photos/isef-2026-badge.png",
  badgeDescription: "Regeneron ISEF, a program of Society for Science, Phoenix 2026",
  orbitCaption: "The real orbit of asteroid 7889, seen from above. I helped measure it.",

  photo: "photos/aditya.jpg",
  photoDescription: "Aditya Yadav smiling in the sun, in front of a pale blue wall",

  about: [
    "My science career began with a loss. In seventh grade I took a water filter made of sand and gravel to a science fair, and the next booth had a robot. A working one. I avoided the science fair notice for years, until India landed Chandrayaan-3 on the Moon and I ran out of excuses.",
    "Since then I have spent four days working up the nerve to send one email, followed an asteroid for four nights, and sewn a small sealskin seal in the Arctic. In my spare time I write stories that begin with \"what if\", which is suspiciously close to physics."
  ],

  // Awards, strongest first.
  honours: [
    { year: "2026", title: "Regeneron ISEF Finalist", text: "One of 20 students chosen for Team India from more than 6,000 applicants." },
    { year: "2026", title: "Diana Award Recipient", text: "One of 198 young people from 44 countries, recognised for social impact.", link: "https://diana-award.org.uk/roll-of-honour" },
    { year: "2025", title: "Queen's Commonwealth Essay Competition, Senior Gold", text: "Chosen from 53,434 entries across 54 countries." },
    { year: "2026", title: "IRIS National Fair, Gold Award", text: "Among the top 30 student research projects in India." },
    { year: "2025", title: "World Science Scholar", text: "One of 52 students chosen worldwide by the World Science Festival." },
    { year: "2025", title: "Summer Science Program, full scholarship", text: "One of three students admitted from India, from more than 3,700 applicants worldwide." }
  ],
  // Certificates, shown in their original colors. Check each one for private details first.
  certificates: [
    { file: "photos/diana-award-2026.jpg", width: 900, height: 1273, description: "The Diana Award certificate, November 2026: Aditya Yadav can change the world", caption: "The Diana Award, 2026" },
    { file: "photos/commonwealth-gold-2025.jpg", width: 1000, height: 810, description: "Gold Award certificate from the Queen's Commonwealth Essay Competition 2025, awarded to Aditya Yadav", caption: "Queen's Commonwealth Essay, 2025" },
    { file: "photos/summer-science-program-2025.jpg", width: 1100, height: 660, description: "Summer Science Program certificate for Aditya Yadav, for determining the orbit of a near-Earth asteroid, University of Colorado Boulder, July 26, 2025", caption: "Summer Science Program, 2025" }
  ],
  moreHonours: [
    { year: "2025", title: "S.-T. Yau High School Science Award (Asia), semifinalist" },
    { year: "2025", title: "International Research Olympiad, semifinalist, top 10% globally" },
    { year: "2025", title: "RSI-India, one of about 32 students selected nationwide" },
    { year: "2025", title: "Roote Fellow" },
    { year: "2024", title: "Smart AI Hackathon finalist, the only high-school student among 50 finalists" },
    { year: "2024", title: "Innovation Oasis, IIIT Nagpur, top 20 of more than 700 teams with KrishiBots" }
  ],

  research: [
    {
      year: "2026", title: "Steering light through noise",
      image: "photos/isef-2026.jpg", imageWidth: 800, imageHeight: 1000, imageDescription: "Aditya in a tan blazer beside his quantum physics poster at Regeneron ISEF", caption: "At my booth, Regeneron ISEF 2026",
      problem: "Quantum networks have to move light without losing it. Real chips leak and have flaws, and a fixed setting cannot adjust to them.",
      method: "I simulated a pair of photons crossing a chain of four sites, and let an algorithm learn how to shift the light's phase in six steps along the way. I worked alone, without a mentor.",
      result: "On 24 patterns of noise it had never seen, my method won every time: an average fidelity of 0.705, against 0.306 with a fixed setting.",
      chart: "photons"
    },
    {
      year: "2025", title: "The orbit of asteroid 7889",
      image: "photos/telescope-2025.jpg", imageWidth: 800, imageHeight: 1000, imageDescription: "A large telescope lit by red light under a starry sky", caption: "A telescope night, July 2025",
      problem: "Asteroid 7889 travels close to Earth's path. To know where it is going, you first have to measure exactly where it is.",
      method: "At the Summer Science Program in Colorado, three of us photographed it on four nights in July 2025. We turned those positions into an orbit in Python, with a method Gauss invented in 1801.",
      result: "The Minor Planet Center, which keeps the world's record of asteroids, accepted and published all 12 of our positions. The drawing at the top of this page is that asteroid's orbit."
    },
    {
      year: "2026", title: "Power from shaking bridges",
      problem: "Sensors that watch over bridges run on batteries that somebody has to climb up and replace.",
      method: "I shaped a metal plate so that vibrations bounce around inside it chaotically and gather at one spot. Then I simulated it with recordings from a real bridge in Germany.",
      result: "It harvested 2.27 times the energy of a plain plate of the same mass, over a range of frequencies nearly ten times wider. The amounts are still tiny, so making it bigger comes next."
    }
  ],

  community: [
    { year: "Ongoing", title: "Safe water for my village", text: "I tested our wells and handpumps and found nearly all of them unsafe, so I took the results to our state legislator and won $2,000 for filters that need no electricity. They are now in 68 households, and treated wells serve over half the village." },
    { year: "Ongoing", title: "Inspire Science Foundation", text: "I founded it to teach STEM for free. So far I have taught more than 150 students. All 23 who entered the International Research Olympiad had their fees waived, and two became semifinalists." },
    { year: "Ongoing", title: "AI Youth Global Organization", text: "As Senior Chair for India, I bring free, open-source AI courses to students here. We have reached more than 1,000." },
    { year: "2025", title: "Science Summit at UNGA80", text: "I spoke online as a panelist about AI and policy for rural areas." }
  ],

  expedition: {
    year: "2026", title: "Science in the high Arctic",
    image: "photos/arctic-2026.jpg", imageWidth: 1000, imageHeight: 1000, imageDescription: "Aditya in a red expedition jacket beside a glacial lake and bare rock slopes", caption: "Students on Ice, summer 2026",
    text: "I was the only participant from India on a fully funded Students on Ice expedition to Nunavut and Greenland. I measured the chemistry of Arctic hot springs, deployed ocean drifters, and learned from Inuit elders."
  },

  now: "I'm finishing the IB Diploma, preparing my photon paper for the Journal of Emerging Investigators, and still teaching.",

  email: "inspiresciencefoundation@gmail.com",
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/aditya-yadav-ai" },
    { label: "Instagram", url: "https://www.instagram.com/adit.ya9301yadav/" }
  ]
};
