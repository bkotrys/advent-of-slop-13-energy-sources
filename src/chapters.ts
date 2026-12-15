export const references = {
  gut: [
    'NIDDK',
    'Your digestive system and how it works',
    'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works',
  ],
  lungs: ['NHLBI', 'The respiratory system', 'https://www.nhlbi.nih.gov/health/lungs/respiratory-system'],
  food: [
    'Molecular Biology of the Cell',
    'How cells obtain energy from food',
    'https://www.ncbi.nlm.nih.gov/books/NBK26882/',
  ],
  split: ['OpenStax Biology 2e', 'Glycolysis', 'https://openstax.org/books/biology-2e/pages/7-2-glycolysis'],
  cycle: [
    'OpenStax Biology',
    'Oxidation of pyruvate and the citric acid cycle',
    'https://openstax.org/books/biology/pages/7-3-oxidation-of-pyruvate-and-the-citric-acid-cycle',
  ],
  chain: [
    'The Cell, A Molecular Approach',
    'The mechanism of oxidative phosphorylation',
    'https://www.ncbi.nlm.nih.gov/books/NBK9885/',
  ],
  fermentation: [
    'OpenStax Biology 2e',
    'Metabolism without oxygen',
    'https://openstax.org/books/biology-2e/pages/7-5-metabolism-without-oxygen',
  ],
  rotor: ['RCSB PDB-101', 'ATP synthase', 'https://pdb101.rcsb.org/motm/72'],
  yield: [
    'NIGMS',
    'ATP’s amazing power',
    'https://nigms.nih.gov/biobeat/2022/11/science-snippet-atps-amazing-power',
  ],
  contraction: [
    'The Cell, A Molecular Approach',
    'Actin, myosin, and cell movement',
    'https://www.ncbi.nlm.nih.gov/books/NBK9961/',
  ],
};

export type Source = keyof typeof references;
export interface Label {
  name: string;
  // Point on the specimen and position of the caption in an 800 × 800 view.
  pin: [number, number, number, number];
  cool?: boolean;
  text: string;
  ref: Source;
}

export interface Chapter {
  nav: string;
  location: string;
  heading: [string, string];
  summary: string;
  labels: Label[];
  detail: { title: string; paragraphs: string[]; equation: string; refs: Source[] };
}

export const chapters: Chapter[] = [
  {
    nav: 'The body',
    location: 'From food to ATP',
    heading: ['The energy', 'within'],
    summary:
      'Your body uses oxygen to extract energy from food. Follow glucose into a muscle cell as it makes ATP, the molecule that powers your next step.',
    labels: [
      {
        name: 'Oxygen',
        cool: true,
        pin: [474, 405, 680, 285],
        ref: 'lungs',
        text: 'Deep inside your lungs, oxygen crosses the thin walls of tiny air sacs into the blood. The heart pumps this oxygen-rich blood toward working muscles.',
      },
      {
        name: 'Glucose',
        pin: [374, 685, 94, 644],
        ref: 'gut',
        text: 'Enzymes break starch in foods like bread into sugars, including glucose. Your small intestine absorbs glucose into the blood, which carries it to the liver and other tissues.',
      },
      {
        name: 'Muscle',
        pin: [613, 477, 726, 548],
        ref: 'yield',
        text: 'A muscle fiber needs ATP every time it contracts. Follow one glucose molecule into this fiber to see how it keeps making ATP. Muscles can also use other fuels, including fatty acids.',
      },
    ],
    detail: {
      title: 'Two paths to the same cell',
      paragraphs: [
        'Imagine taking a bite of toast before a walk. Your digestive tract breaks the starch into glucose. Meanwhile, each breath brings oxygen to your lungs. Both travel through your bloodstream.',
        'Glucose supplies chemical energy. Oxygen has a different job. At the end of a chain of reactions, it accepts electrons and helps form water. Along the way, the cell captures some of the released energy in ATP, or adenosine triphosphate. Some energy escapes as heat.',
        'The equation below sums up the complete oxidation of glucose. The real process takes many small steps. Tap a label on each illustration to explore one of them.',
      ],
      equation: 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O',
      refs: ['gut', 'lungs', 'food', 'yield'],
    },
  },
  {
    nav: 'Glycolysis',
    location: 'Muscle cell · Cytosol',
    heading: ['Splitting', 'glucose'],
    summary:
      'Enzymes split glucose into two molecules of pyruvate. The cell spends two ATP and makes four, gaining two before oxygen comes into play.',
    labels: [
      {
        name: 'Glucose',
        pin: [398, 204, 172, 117],
        ref: 'split',
        text: 'Each gold sphere represents one carbon atom. The cell spends two ATP to rearrange the sugar and attach phosphate groups. Other atoms and intermediate steps are omitted here.',
      },
      {
        name: '2 pyruvate',
        pin: [594, 552, 672, 630],
        ref: 'split',
        text: 'Both halves end up as pyruvate. When the mitochondrion can process them, each carries three of the original six carbon atoms into its interior.',
      },
      {
        name: '2 ATP net',
        cool: true,
        pin: [240, 397, 98, 345],
        ref: 'split',
        text: 'Each half produces two ATP. Subtract the initial cost of two and the cell gains two ATP per glucose. It also loads two electron carriers called NADH.',
      },
    ],
    detail: {
      title: 'An early return',
      paragraphs: [
        'Glycolysis means splitting sugar. Ten enzyme-driven steps take place in the cytosol, the fluid portion of the cell outside its organelles. The diagram tracks just the carbons, leaving out the intermediate molecules.',
        'Some of the energy goes into ATP directly as enzymes transfer phosphates onto ADP. A molecule called NAD⁺ picks up electrons and becomes NADH. Its electrons can reach the respiratory chain through shuttle systems.',
        'When oxygen is scarce, muscle cells can turn pyruvate into lactate. That regenerates NAD⁺ so glycolysis can continue making a small amount of ATP.',
      ],
      equation: '1 glucose → 2 pyruvate · 2 net ATP · 2 NADH',
      refs: ['split', 'food', 'fermentation'],
    },
  },
  {
    nav: 'Krebs cycle',
    location: 'Mitochondrion · Matrix',
    heading: ['Collecting', 'electrons'],
    summary:
      'Pyruvate loses a carbon as CO₂. Its two remaining carbons enter the Krebs cycle, where molecules called carriers pick up electrons.',
    labels: [
      {
        name: 'Matrix',
        pin: [332, 425, 116, 281],
        ref: 'cycle',
        text: 'The matrix is the fluid enclosed by the inner membrane. Here, pyruvate becomes acetyl-CoA. Its two-carbon acetyl group joins a four-carbon molecule to start a turn of the cycle.',
      },
      {
        name: 'Carriers',
        cool: true,
        pin: [478, 293, 694, 222],
        ref: 'cycle',
        text: 'NADH and FADH₂ carry electrons to the respiratory chain. A single turn of the cycle loads three NADH and one FADH₂.',
      },
      {
        name: 'Cristae',
        pin: [471, 481, 646, 621],
        ref: 'chain',
        text: 'These folds of the inner membrane give more room to the protein complexes that transfer electrons and make ATP. The next view opens up one of these folds.',
      },
    ],
    detail: {
      title: 'A loop that keeps turning',
      paragraphs: [
        'Each pyruvate loses one carbon as CO₂ as it becomes acetyl-CoA. Its acetyl group joins oxaloacetate to form citrate. This gives the Krebs cycle its other name, the citric acid cycle.',
        'A sequence of reactions releases two CO₂ per turn and regenerates oxaloacetate. Carbon atoms mix in the cycle, so the ones that leave on a particular turn can come from an earlier turn.',
        'One glucose supplies two acetyl groups. The two turns together yield six NADH, two FADH₂ and two ATP equivalents, sometimes made first as GTP. The conversion of both pyruvates adds another two NADH and two CO₂.',
      ],
      equation: '2 turns → 6 NADH · 2 FADH₂ · 2 ATP equivalents',
      refs: ['cycle', 'food'],
    },
  },
  {
    nav: 'Electron transport',
    location: 'Inner membrane · Proton pumps',
    heading: ['Building', 'a gradient'],
    summary:
      'Electrons pass along proteins to oxygen. The energy released pumps protons (H⁺) across the membrane, storing energy in a gradient.',
    labels: [
      {
        name: 'Protons',
        pin: [382, 215, 187, 113],
        ref: 'chain',
        text: 'The gold particles are protons. The pumps move them from the matrix up into the space between the two membranes. Both the charge and the concentration difference favor their return.',
      },
      {
        name: 'Electrons',
        cool: true,
        pin: [311, 399, 288, 640],
        ref: 'chain',
        text: 'Follow the blue pulses. Electrons from NADH pass into complex I, then travel via mobile carriers to III and IV. Electrons from FADH₂ enter via complex II, a separate route omitted here.',
      },
      {
        name: 'Water',
        cool: true,
        pin: [623, 546, 661, 649],
        ref: 'chain',
        text: 'At complex IV, one oxygen molecule accepts four electrons and combines with four protons to make two molecules of water. Without this final handoff, the chain backs up.',
      },
    ],
    detail: {
      title: 'Why you need to breathe',
      paragraphs: [
        'Complexes I, III and IV use energy released by the transfer of electrons to pump protons out of the matrix. Ubiquinone and cytochrome c ferry electrons between complexes. The diagram follows the route from NADH.',
        'At the end, oxygen accepts electrons. Take oxygen away in the model and pumping stops. The stored gradient takes a little longer to dissipate as protons return. Try restoring oxygen to rebuild it.',
        'The animation shows direction and cause. Particle counts, speeds and the time it takes the gradient to change are illustrative.',
      ],
      equation: 'O₂ + 4 e⁻ + 4 H⁺ → 2 H₂O',
      refs: ['chain', 'fermentation'],
    },
  },
  {
    nav: 'ATP synthase',
    location: 'Inner membrane · ATP synthase',
    heading: ['A molecular', 'turbine'],
    summary:
      'Protons flow back through ATP synthase, spinning its rotor. As the shaft turns, the protein joins ADP and phosphate to make ATP.',
    labels: [
      {
        name: 'Proton flow',
        pin: [464, 224, 630, 121],
        ref: 'rotor',
        text: 'The membrane blocks most protons. ATP synthase gives them a route back into the matrix, converting the energy of their downhill flow into rotation.',
      },
      {
        name: 'Rotor',
        pin: [390, 396, 155, 424],
        ref: 'rotor',
        text: 'The ring in the membrane spins a central shaft. A stationary brace holds the outer catalytic head still while the shaft turns inside it.',
      },
      {
        name: 'ATP',
        cool: true,
        pin: [477, 554, 640, 629],
        ref: 'rotor',
        text: 'Three catalytic sites take turns binding ADP and phosphate, forming ATP and releasing it. New ATP can leave the mitochondrion to do work elsewhere in the cell.',
      },
    ],
    detail: {
      title: 'Turning motion into chemistry',
      paragraphs: [
        'The membrane part of ATP synthase is called F₀. Protons pass through it and drive a rotating ring. A shaft transmits that rotation to the F₁ head on the matrix side.',
        'As the shaft turns, three sites in the head cycle through different shapes. One holds ADP and inorganic phosphate, another holds ATP tightly, and another opens to release ATP.',
        'The oxygen switch controls the upstream electron transport chain. The motor can keep making ATP briefly after pumping stops, until the gradient runs down. Glycolysis can still supply some ATP separately.',
      ],
      equation: 'ADP + phosphate + energy → ATP + H₂O',
      refs: ['rotor', 'chain', 'fermentation'],
    },
  },
  {
    nav: 'Muscle work',
    location: 'Muscle fiber · Contraction',
    heading: ['Energy', 'in motion'],
    summary:
      'Myosin grips a strand of actin and pulls. ATP lets it release and reset. Together, these tiny movements power a single step.',
    labels: [
      {
        name: 'Actin',
        cool: true,
        pin: [451, 282, 634, 132],
        ref: 'contraction',
        text: 'The blue strand slides past the thick filament below. In an activated muscle, calcium exposes binding sites on actin so myosin can attach.',
      },
      {
        name: 'Myosin',
        pin: [378, 414, 140, 470],
        ref: 'contraction',
        text: 'This gold lever swings while attached to actin. The stroke slides actin. When a new ATP binds, the head lets go and can prepare for another pull.',
      },
      {
        name: 'Thick filament',
        pin: [501, 561, 585, 696],
        ref: 'contraction',
        text: 'Many myosin molecules assemble into a thick filament. The animation isolates one head so you can follow the repeated cycle of binding, pulling, detaching and resetting.',
      },
    ],
    detail: {
      title: 'One glucose, many turns',
      paragraphs: [
        'ATP binding releases myosin from actin. Myosin splits ATP into ADP and phosphate, priming its head. It binds actin again and swings as the products are released. Many heads working out of step keep the pull going.',
        'A common estimate for fully oxidizing one glucose is about 30 ATP. Two come from glycolysis, two ATP equivalents from the Krebs cycle and most of the rest from ATP synthase. The exact yield varies.',
        'ATP gets recycled continuously. The feeling of having energy also depends on sleep, stress and other factors. This model follows chemical energy in an active muscle.',
      ],
      equation: 'ATP + H₂O → ADP + phosphate + energy for work',
      refs: ['contraction', 'food', 'yield'],
    },
  },
];
