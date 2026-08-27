import { ISLSign, ScenarioCategory } from '../types';

export const ISL_SIGNS: ISLSign[] = [
  // --- EMERGENCY SIGNS ---
  {
    id: 'help',
    label: 'HELP',
    category: 'emergency',
    hindi: 'मदद',
    telugu: 'సహాయం',
    description: 'Place closed fist of one hand with thumb up on top of flat palm of the other hand and lift upwards.',
    tips: 'Ensure the supportive flat palm stays horizontal while lifting the fist with thumb up.',
    fingerPattern: 'Right fist (thumbs up) placed onto flat left palm, raised together twice.',
    severity: 'critical',
    svgIconKey: 'help'
  },
  {
    id: 'medical_emergency',
    label: 'MEDICAL EMERGENCY',
    category: 'emergency',
    hindi: 'चिकित्सा आपातकाल',
    telugu: 'వైద్య అత్యవసర పరిస్థితి',
    description: 'Cross index fingers at wrists to form a red cross shape, then make an urgent pulsing motion.',
    tips: 'Keep fingers crisp and centered in front of the chest.',
    fingerPattern: 'Both index fingers forming a cross symbol, then palms pressing chest.',
    severity: 'critical',
    svgIconKey: 'medical'
  },
  {
    id: 'danger',
    label: 'DANGER',
    category: 'emergency',
    hindi: 'खतरा',
    telugu: 'ప్రమాదం',
    description: 'Both hands open, fingers clawed, moving outward and downward with alert facial expression.',
    tips: 'Claw fingers firmly and move both hands diagonally downwards.',
    fingerPattern: 'Curved clawed fingers pointing forward, shaking with intensity.',
    severity: 'critical',
    svgIconKey: 'danger'
  },
  {
    id: 'police',
    label: 'POLICE',
    category: 'emergency',
    hindi: 'पुलिस',
    telugu: 'పోలీస్',
    description: 'Touch right shoulder with two fingers (index and middle) indicating a police epaulet badge.',
    tips: 'Tap the two fingers twice lightly against the shoulder/collar area.',
    fingerPattern: 'Right hand index and middle finger tapping right shoulder.',
    severity: 'urgent',
    svgIconKey: 'police'
  },
  {
    id: 'ambulance',
    label: 'AMBULANCE',
    category: 'emergency',
    hindi: 'एम्बुलेंस',
    telugu: 'అంబులెన్స్',
    description: 'One open hand flashing/twisting above head mimicking the rotating siren beacon.',
    tips: 'Twist the open hand repeatedly above head level.',
    fingerPattern: 'Right hand open above head, rotating clockwise to mimic siren light.',
    severity: 'critical',
    svgIconKey: 'ambulance'
  },
  {
    id: 'fire',
    label: 'FIRE',
    category: 'emergency',
    hindi: 'आग',
    telugu: 'అగ్ని / మంటలు',
    description: 'Both hands upward with wiggling fingers moving upwards like rising flames.',
    tips: 'Wiggle all 10 fingers while moving hands from waist level to face level.',
    fingerPattern: 'Open hands, fingers independently fluttering while moving upwards.',
    severity: 'critical',
    svgIconKey: 'fire'
  },

  // --- HEALTHCARE SIGNS ---
  {
    id: 'doctor',
    label: 'Doctor',
    category: 'healthcare',
    hindi: 'डॉक्टर',
    telugu: 'డాక్టర్',
    description: 'Tap the wrist with two fingers of the other hand as if checking pulse.',
    tips: 'Keep wrist still and use index and middle fingers to tap twice on pulse.',
    fingerPattern: 'Index and middle fingers tapping inner wrist of opposite hand.',
    severity: 'normal',
    svgIconKey: 'doctor'
  },
  {
    id: 'pain',
    label: 'Pain',
    category: 'healthcare',
    hindi: 'दर्द',
    telugu: 'నొప్పి',
    description: 'Point index fingers toward each other and twist repeatedly with a pained expression.',
    tips: 'Keep index tips about 2 inches apart while rotating them in opposite directions.',
    fingerPattern: 'Both index fingers pointing at each other, twisting inward.',
    severity: 'urgent',
    svgIconKey: 'pain'
  },
  {
    id: 'medicine',
    label: 'Medicine',
    category: 'healthcare',
    hindi: 'दवा',
    telugu: 'మందు',
    description: 'Circle middle finger tip on the open flat palm of the other hand (grinding mortar & pestle).',
    tips: 'Make small circular grinding motions with the middle finger tip on palm.',
    fingerPattern: 'Right middle finger touching center of left open flat palm.',
    severity: 'normal',
    svgIconKey: 'medicine'
  },
  {
    id: 'water',
    label: 'Water',
    category: 'healthcare',
    hindi: 'पानी',
    telugu: 'నీరు',
    description: 'Form W shape with 3 middle fingers and tap index finger against chin/mouth twice.',
    tips: 'Hold index, middle, and ring finger upward, pinky & thumb curled, tap chin.',
    fingerPattern: 'Three fingers upright (W-hand) tapping lower lip/chin.',
    severity: 'normal',
    svgIconKey: 'water'
  },

  // --- EDUCATION SIGNS ---
  {
    id: 'teacher',
    label: 'Teacher',
    category: 'education',
    hindi: 'अध्यापक / शिक्षक',
    telugu: 'ఉపాధ్యాయుడు / టీచర్',
    description: 'Flattened O-hands at temples moving forward, followed by flat hands moving down (person marker).',
    tips: 'Sign "teach" moving hands out from head, then sweep hands downwards.',
    fingerPattern: 'Flattened O hands pushing forward from forehead.',
    severity: 'normal',
    svgIconKey: 'teacher'
  },
  {
    id: 'question',
    label: 'Question',
    category: 'education',
    hindi: 'प्रश्न / सवाल',
    telugu: 'ప్రశ్న',
    description: 'Draw a question mark in the air with right index finger, ending with a small dot tap.',
    tips: 'Keep index finger erect, curve down and tap a sharp dot.',
    fingerPattern: 'Index finger tracing a hook shape in the air.',
    severity: 'normal',
    svgIconKey: 'question'
  },
  {
    id: 'exam',
    label: 'Exam',
    category: 'education',
    hindi: 'परीक्षा',
    telugu: 'పరీక్ష',
    description: 'Both hands flat facing down, alternating up and down like testing/evaluating papers.',
    tips: 'Keep fingers together and palms parallel.',
    fingerPattern: 'Flat palms face down, alternating gentle downward presses.',
    severity: 'normal',
    svgIconKey: 'exam'
  },
  {
    id: 'book',
    label: 'Book',
    category: 'education',
    hindi: 'किताब / पुस्तक',
    telugu: 'పుస్తకం',
    description: 'Palms together like a closed book, then opened like turning the pages.',
    tips: 'Keep pinky sides together while opening palms upward.',
    fingerPattern: 'Palms joined vertically, opening hinge-like with pinkies touching.',
    severity: 'normal',
    svgIconKey: 'book'
  },
  {
    id: 'homework',
    label: 'Homework',
    category: 'education',
    hindi: 'गृहकार्य',
    telugu: 'హోంవర్క్',
    description: 'Touch chin to ear (Home), then tap one flat fist atop the other (Work).',
    tips: 'Two-part compound sign: Home then Work.',
    fingerPattern: 'Pinch at cheek, then flat right fist tapping back of left wrist.',
    severity: 'normal',
    svgIconKey: 'homework'
  },

  // --- DAILY SIGNS ---
  {
    id: 'hello',
    label: 'Hello',
    category: 'daily',
    hindi: 'नमस्ते / हैलो',
    telugu: 'నమస్కారం / హలో',
    description: 'Open hand with fingers together, placed near temple and waved gently outward (salute-wave).',
    tips: 'Ensure palm faces outward and movement starts from near the forehead.',
    fingerPattern: 'Open flat hand moving gently outward from temple.',
    severity: 'normal',
    svgIconKey: 'hello'
  },
  {
    id: 'yes',
    label: 'Yes',
    category: 'daily',
    hindi: 'हाँ',
    telugu: 'అవును',
    description: 'Form a closed fist and nod the wrist up and down like a nodding head.',
    tips: 'Keep fist closed and bend only at the wrist in a smooth nodding motion.',
    fingerPattern: 'Closed fist (S-hand) nodding at the wrist twice.',
    severity: 'normal',
    svgIconKey: 'yes'
  },
  {
    id: 'no',
    label: 'No',
    category: 'daily',
    hindi: 'नहीं',
    telugu: 'కాదు / లేదు',
    description: 'Snap index and middle fingers together against the thumb twice.',
    tips: 'Quick, crisp snapping motion between index+middle and the thumb.',
    fingerPattern: 'Index and middle fingers closing firmly against thumb tip.',
    severity: 'normal',
    svgIconKey: 'no'
  },
  {
    id: 'thank_you',
    label: 'Thank You',
    category: 'daily',
    hindi: 'धन्यवाद / शुक्रिया',
    telugu: 'ధన్యవాదాలు',
    description: 'Touch flat fingers of right hand to chin/lips, then extend palm outward towards person.',
    tips: 'Start at chin with palm facing you, extend out with palm facing upward/forward.',
    fingerPattern: 'Fingertips touching lower lip, extending outward with friendly smile.',
    severity: 'normal',
    svgIconKey: 'thank_you'
  },
  {
    id: 'please',
    label: 'Please',
    category: 'daily',
    hindi: 'कृपया',
    telugu: 'దయచేసి',
    description: 'Rub open flat right palm in a gentle circular clockwise motion over chest/heart area.',
    tips: 'Keep palm flat against chest, making circular rubs.',
    fingerPattern: 'Flat open palm rubbing clockwise over upper chest.',
    severity: 'normal',
    svgIconKey: 'please'
  },
  {
    id: 'good_morning',
    label: 'Good Morning',
    category: 'daily',
    hindi: 'शुभ प्रभात',
    telugu: 'శుభోదయం',
    description: 'Sign "Good" (chin to flat palm) then right arm rises up like sun rising over horizon.',
    tips: 'Left arm horizontal representing horizon, right hand rising from beneath.',
    fingerPattern: 'Good sign followed by right hand rising upward over horizontal left forearm.',
    severity: 'normal',
    svgIconKey: 'sun'
  },

  // --- TRAVEL & PUBLIC SERVICES ---
  {
    id: 'hospital',
    label: 'Hospital',
    category: 'travel',
    hindi: 'अस्पताल',
    telugu: 'ఆసుపత్రి',
    description: 'Trace a cross shape on your upper left arm using index and middle fingers (H-hand).',
    tips: 'Draw vertical line then horizontal line on the opposite bicep.',
    fingerPattern: 'Two fingers drawing a medical cross on upper arm.',
    severity: 'normal',
    svgIconKey: 'hospital'
  },
  {
    id: 'ticket',
    label: 'Ticket',
    category: 'travel',
    hindi: 'टिकट',
    telugu: 'టికెట్',
    description: 'Bent index and middle finger of right hand sandwiching the edge of flat left hand.',
    tips: 'Like punching a ticket with curved fingers over flat palm edge.',
    fingerPattern: 'Curved index & middle finger clipping edge of flat left palm.',
    severity: 'normal',
    svgIconKey: 'ticket'
  },
  {
    id: 'stop',
    label: 'Stop',
    category: 'travel',
    hindi: 'रुकिए / रोको',
    telugu: 'ఆగండి',
    description: 'Chop the side of flat right hand sharply down into the open flat palm of left hand.',
    tips: 'Make a decisive stopping chop motion into the horizontal palm.',
    fingerPattern: 'Vertical open right hand chopping firmly onto horizontal left palm.',
    severity: 'urgent',
    svgIconKey: 'stop'
  },
  {
    id: 'station',
    label: 'Station',
    category: 'travel',
    hindi: 'स्टेशन',
    telugu: 'స్టేషన్',
    description: 'Two fingers (legs/wheels) moving along flat horizontal palm platform.',
    tips: 'Mimics a train pulling alongside a stationary station platform.',
    fingerPattern: 'V-hand moving smoothly across open left palm.',
    severity: 'normal',
    svgIconKey: 'station'
  },
  {
    id: 'restroom',
    label: 'Restroom',
    category: 'travel',
    hindi: 'शौचालय / वॉशरूम',
    telugu: 'విశ్రాంతి గది / వాష్‌రూమ్',
    description: 'Form letter T (thumb tucked between index & middle) and shake gently side to side.',
    tips: 'Hold T-hand upright and oscillate wrist.',
    fingerPattern: 'T-hand shape gently shaking side to side.',
    severity: 'normal',
    svgIconKey: 'restroom'
  },

  // --- ALPHABET (A-Z) ---
  ...['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z'].map((letter) => {
    return {
      id: `letter_${letter.toLowerCase()}`,
      label: letter,
      category: 'daily' as ScenarioCategory,
      hindi: `वर्णमाला '${letter}'`,
      telugu: `అక్షరం '${letter}'`,
      description: `Indian Sign Language handshape representation for English letter ${letter}.`,
      tips: `Hold hand steady inside the green detection area facing the camera.`,
      fingerPattern: `Standard ISL Fingerspelling posture for ${letter}.`,
      severity: 'normal' as const,
      svgIconKey: 'alphabet'
    };
  }),

  // --- NUMBERS (1-10) ---
  ...['1','2','3','4','5','6','7','8','9','10'].map((num) => {
    return {
      id: `num_${num}`,
      label: num,
      category: 'daily' as ScenarioCategory,
      hindi: `संख्या ${num}`,
      telugu: `సంఖ్య ${num}`,
      description: `Indian Sign Language numeral representation for number ${num}.`,
      tips: `Display clearly with fingers erect in front of the lens.`,
      fingerPattern: `ISL digit posture for ${num}.`,
      severity: 'normal' as const,
      svgIconKey: 'number'
    };
  })
];

export const SCENARIO_LIST: { id: ScenarioCategory; label: string; hindi: string; telugu: string; icon: string; description: string }[] = [
  { id: 'all', label: 'All Vocabulary', hindi: 'सभी शब्दावली', telugu: 'అన్ని పదాలు', icon: 'Layers', description: 'Comprehensive ISL vocabulary across all scenarios and alphabets.' },
  { id: 'emergency', label: 'Emergency SOS', hindi: 'आपातकालीन सहायता', telugu: 'అత్యవసర సహాయం', icon: 'AlertTriangle', description: 'Urgent medical, police, fire and distress signs with quick broadcast.' },
  { id: 'healthcare', label: 'Healthcare & Medical', hindi: 'स्वास्थ्य एवं चिकित्सा', telugu: 'ఆరోగ్యం మరియు వైద్యం', icon: 'HeartPulse', description: 'Doctor, pain, medication, water and symptoms for clinical communication.' },
  { id: 'daily', label: 'Daily Life & Basics', hindi: 'दैनिक बातचीत', telugu: 'రోజువారీ సంభాషణ', icon: 'MessageCircle', description: 'Greetings, affirmations, polite phrases, letters and numbers.' },
  { id: 'education', label: 'Education & Learning', hindi: 'शिक्षा एवं अध्ययन', telugu: 'విద్య మరియు అభ్యాసం', icon: 'GraduationCap', description: 'Classroom signs, teacher, questions, exams and assignments.' },
  { id: 'travel', label: 'Travel & Public Services', hindi: 'यात्रा एवं सार्वजनिक सेवाएं', telugu: 'ప్రయాణం & ప్రజా సేవలు', icon: 'MapPin', description: 'Transit, stations, police counters, tickets and public facilities.' },
];
