"""Pharmacology Mid-Module Revision: transcribed word for word from the guide's pages.
Writes phar_sum.json in the same block format as guide_sum.json.
Block kinds used here (on top of the guide ones):
  h3 {h, meta[], star}       section heading with slide / doctor pills
  cards {items:[{n,h,b,meta[]}], cols}
  must {h, b, meta[]}        red MUST MEMORIZE box
  quote {h}                  doctor's exact words (Arabic kept verbatim)
  trick {h}                  MCQ TRAP box
  dia {name, cap}            redrawn diagram
  table {rows, head}
  list {items:[{mk,h,lv}]}
  note {h, b, meta[]}        side / low-priority box
"""
import sys, os, json, re
sys.stdout.reconfigure(encoding='utf-8')

def md(s):
    s = s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)

def H(h, *meta, star=False): return {'t': 'h3', 'h': md(h), 'meta': list(meta), 'star': star}
def P(h): return {'t': 'p', 'h': md(h)}
def Q(h): return {'t': 'quote', 'h': md(h)}
def T(h): return {'t': 'trick', 'h': md(h)}
def M(h, b, *meta): return {'t': 'must', 'h': md(h), 'b': md(b), 'meta': list(meta)}
def N(h, b, *meta): return {'t': 'note', 'h': md(h), 'b': md(b), 'meta': list(meta)}
def L(*items, mk='•'): return {'t': 'list', 'items': [{'mk': mk, 'h': md(i), 'lv': 0} for i in items]}
def C(items, cols=2): return {'t': 'cards', 'cols': cols, 'items': [{'n': n, 'h': md(h), 'b': md(b), 'meta': list(m)} for (n, h, b, *m) in items]}
def TB(head, *rows): return {'t': 'table', 'rows': [[md(c) for c in head]] + [[md(c) for c in r] for r in rows]}
def D(name, cap=''): return {'t': 'dia', 'name': name, 'cap': md(cap)}

DOC = 'د. منار / الدكتورة قالت بالنص'

S1 = [
    # page 3
    H('PK vs PD', 'Slide 3', 'Doctor: know both definitions', star=True),
    C([('PK', 'Pharmacokinetics (PK)', '**What the body does to the drug**, or movement of the drug in the body. It studies **ADME**: Absorption, Distribution, Metabolism, Excretion.'),
       ('PD', 'Pharmacodynamics (PD)', '**What the drug does to the body**, or the effect of the drug. It studies the **mechanism of drug action** and pharmacological effects.')]),
    M('Receptor', 'A **chemically reactive (chemosensitive) macromolecule, protein in nature**, present **inside or on the surface of the cell**. Can be **stimulated by agonist** drugs and **blocked by antagonist** drugs.', 'Slide 59', 'Doctor: memorize word for word'),
    Q('تعريف الريسبتور احفظوه صم، عبارة عن بروتين على السطح أو جوة الخلية'),
    H('Four receptor classes + example', 'Slide 59', star=True),
    D('receptors4'),
    Q('أشكال وأصناف المستقبلات والأمثلة عليها تحفظوها صم، كل نوع بالمثال بتاعه'),
    # page 4
    H('Core pharmacodynamic definitions', 'Slide 60', 'Doctor: memorize word for word', star=True),
    C([('01', 'Affinity', 'The ability of the drug to **associate and fit onto the receptor** forming a drug–receptor complex.'),
       ('02', 'Intrinsic activity', 'The ability of the drug–receptor complex to **evoke a response**.'),
       ('03', 'Efficacy', 'The **magnitude of response** a drug causes when it interacts with a receptor. Measured by **Emax**.'),
       ('04', 'Potency', 'The **amount of drug necessary** to produce a given magnitude of response. Usually **EC50** is used: the concentration of a drug producing **50% of the maximum effect**.')]),
    Q('الأربع تعريفات دول احفظوهم صم: Affinity, Intrinsic activity, Efficacy, Potency'),
    D('graded', 'Graded dose–response: effect of various doses of a drug **on an individual**. Potency & efficacy are read from this curve.'),
    N('Read the curve', '**Potency** → look at EC50 (left–right). Drug A has the lower EC50, so A is **more potent** than B.\n**Efficacy** → look at Emax (height). A and B reach the same Emax: **equal efficacy**.\nThe **partial agonist** plateaus lower: **low efficacy** even at full occupancy.', 'From the slides'),
    T('“More potent” does **not** mean “more effective”. Potency = EC50 (dose needed); efficacy = Emax (maximum response).'),
    C([('G', 'Graded dose–response', 'Describes the effect of various doses of a drug **on an individual**. Potency & efficacy can be deduced from it.', 'From the slides'),
       ('Q', 'Quantal dose–response', 'Shows the effect of various doses of a drug **on population individuals**: the doses that produce a given effect in a population. Gives ED50, TD50, LD50.', 'From the slides')]),
    # page 5
    H('Doses & therapeutic index', 'Slides 63, 74'),
    {'t': 'table', 'cap': md('Three doses'), 'meta': ['Slide 74', 'Doctor: know these definitions'], 'rows': [
        [md('**Therapeutic dose**'), md('the average dose given to adult patient to produce therapeutic effect')],
        [md('**Maximal tolerated dose**'), md('the largest dose of drug that can be taken safely')],
        [md('**Toxic or lethal dose**'), md('the dose that produces toxicity or death')]], 'nohead': True},
    D('quantal', 'Quantal curve: doses that produce a given effect **in a population**.'),
    N('From the quantal curve', '**ED50** = dose at which 50% of subjects exhibit a therapeutic response to a drug\n**TD50** = dose at which 50% of subjects experience a toxic response\n**LD50** = dose at which 50% of subjects die', 'Slide 63'),
    {'t': 'must', 'h': md('Therapeutic Index (TI) = Margin of Safety'), 'formula': ['TI', 'LD50', 'ED50'],
     'b': md('**Higher TI = safer** (e.g. penicillin). **Lower TI = greater possibility of toxicity** (e.g. warfarin).'), 'meta': []},
    N('TI in the Pharmacodynamics 2 deck', '**LD50** = lethal dose to 50% of the population in animal experiments; **ED50** = the effective dose in 50% of animals.\n**TI is a measure of a drug’s safety**: the lower the TI, the greater the possibility of toxicity; the higher the TI, the safer the drug.', 'From the slides'),
    Q('يجيلكم اللعب في شكل المعادلة كـ MCQ ويطلب الأمان بين دوائين'),
    T('Doctor’s MCQ: **Therapeutic index equals** ED50/LD50 · ED50 + LD50 · **LD50/ED50 ✔**. Expect the equation to be flipped, or asked as “safety between two drugs”: the drug with the higher LD50/ED50 is safer.'),
    # page 6
    H('Agonists vs antagonists', 'Slides 65, 66'),
    {'t': 'table', 'must': True, 'cap': md('Agonist · competitive antagonist · partial agonist'), 'meta': ['Doctor: the whole table, with examples'], 'rows': [
        ['Drug type', 'Affinity', 'Efficacy (intrinsic activity)', 'Dissociation', 'Example'],
        [md('**Agonist**'), 'Affinity', '++++', 'Rapid', 'Acetylcholine'],
        [md('**Competitive antagonist**'), 'Affinity', 'No efficacy', 'Slow', 'Atropine'],
        [md('**Partial agonist**'), 'Affinity', 'Low efficacy', 'Moderate', 'Nicotine (low dose)']]},
    H('Competitive vs non-competitive', 'Slide 66', 'Doctor: definition only, no examples'),
    C([('', 'Competitive antagonist', '- Both agonist and antagonist **compete for the same receptor**.\n- Antagonist prevents the effect of the agonist.\n- **Reversed** by increasing the agonist concentration.\n- **↓ potency** of the agonist (EC50 ↑): curve shifts right.'),
       ('', 'Non-competitive antagonist', '- Both agonist and antagonist act on the same receptor.\n- Antagonist makes the receptor **insensitive** to the agonist.\n- **Not reversed** by increasing the agonist concentration.\n- **↓ efficacy** of the agonist (Emax ↓): curve shifts down.')]),
    D('antag', 'Redrawn for understanding: right shift = lower potency; down shift = lower efficacy.'),
    C([('', 'Reversible vs irreversible', 'Non-competitive is either **reversible** (binds reversibly, ends by metabolism, short; e.g. succinylcholine) or **irreversible** (binds covalently, ends by re-synthesis of new receptors, long; e.g. organophosphorus compounds).', 'Low priority', 'From the slides'),
       ('', 'Other antagonists', '**Inverse agonist**: binds the agonist’s receptor, opposite response (H1 blockers). **Physiological**: adrenaline vs histamine allergic reactions. **Chemical**: sodium bicarbonate neutralizes gastric acid.', 'Low priority', 'From the slides')]),
]
S1 += [
    # page 7
    H('Clinical terms & reactions', 'Slides 78, 80, 84, 88'),
    C([('01', 'Tolerance', 'Failure of responsiveness to the usual dose of a drug.', 'Slide 78'),
       ('02', 'Tachyphylaxis', 'Acute rapid development of acquired tolerance. The original effect **cannot be obtained by increasing the dose**. e.g. **ephedrine on blood pressure** at short regular intervals.', 'Slide 79'),
       ('03', 'Tissue / cross tolerance', 'Tolerance to **some** actions only. **Morphine**: tolerance to analgesic and respiratory depression actions, **not** to its miotic and constipating actions.', 'From the slides')], cols=3),
    N('Drug intolerance (hypersusceptibility)', '**Exaggerated pharmacological response to the usual dose** of the drug, e.g. **adrenaline in thyrotoxicosis**. Slide 84: an exaggerated *normal* response; may be due to decreased clearance or up-regulation of receptors; avoided by decreasing the dose.', 'Slides 80, 84', 'Doctor: definition + example'),
    C([('', 'Idiosyncrasy', 'Abnormal reactions to drugs due to **genetic abnormality**; occurs on the **1st exposure**.\n- **Succinylcholine apnea**: congenital deficiency of plasma pseudo-cholinesterase.\n- **Malignant hyperthermia** (succinylcholine): congenital defective uptake of calcium to sarcoplasmic reticulum.\n- **Hemolytic anemia in G-6-PD deficiency** with aspirin, phenacetin, primaquine, sulfonamides or chloramphenicol.', 'Slides 80, 88'),
       ('', 'Hypersensitivity', 'Abnormal reactions to drugs due to **antigen–antibody reaction**. Example: **penicillin**.', 'Slide 80')]),
    T('Intolerance = exaggerated **normal** response to the usual dose (adrenaline in thyrotoxicosis). Idiosyncrasy = **genetic**. Hypersensitivity = **immune**. Tachyphylaxis = **ephedrine**.'),
    Q('مين اللي مش بيحصلوا مع كل الناس؟ الإيديوسنكريسي والهايبرسينستيفيتي، واحد سببه Genetic abnormality والتاني سببه Antigen-Antibody reaction'),
    C([('', 'Acquired tolerance', 'On repeated administration; more drug is needed for the original effect; reversible (e.g. nitrates, xanthines, barbiturates). Mechanisms: ↓ intestinal absorption · ↑ renal excretion · ↑ metabolism (enzyme induction) · ↓ receptor sensitivity.', 'Low priority', 'From the slides'),
       ('', 'Cumulation', 'Rate of administration of the drug **exceeds the rate of its metabolism or excretion** → drug accumulation in the body and toxic effect, e.g. **digitalis**. Listed in the deck’s objectives (“Define”).', 'Low priority', 'From the slides')]),
    # page 8
    H('Habituation vs addiction', 'Doctor: definition + examples'),
    C([('H', 'Habituation', 'Psychological or emotional dependence for a drug. If suddenly stopped: some **emotional distress** for a short period, but **no physical disturbance**.\n*e.g. tobacco smoking, coffee and tea habits*', 'Slide 81', 'Psychological ✔', 'Physical ✘'),
       ('A', 'Addiction', 'Psychic **and** physical dependence. Body tissues become adapted to the drug to function normally. Sudden stop → **severe withdrawal symptoms / abstinence syndrome**, some the reverse of the drug’s normal actions.\n*e.g. morphine, heroin, barbiturates, ethyl alcohol*', 'Slide 82', 'Psychological ✔', 'Physical ✔')]),
    {'t': 'vs', 'a': md('Habituation = psychological only'), 'b': md('Addiction = psychological + physical + withdrawal')},
    Q('مين أصعب؟ الإدمان سيكولوجيكال وفيزيكال، إنما الهابيتويشن سيكولوجيكال بس'),
    H('Drug interactions', 'From the slides'),
    D('interact'),
    C([('', 'Summation / addition', 'Resultant action = algebraic sum of the two drugs. Only **half the normal dose of each** is required.'),
       ('', 'Synergism', 'Both drugs are active; combined, the net effect is **more than the sum** of their individual effects.'),
       ('', 'Potentiation', 'One drug has **no apparent action** on a system but increases the effect of another, e.g. **barbiturates potentiate the analgesic effect of salicylates**.')], cols=3),
    N('Antagonism: “Enumerate its types”', '**Competitive** · **Non-competitive (reversible / irreversible)** · **Physiological** · **Chemical**\nThe interaction slide ends with “Antagonism: Enumerate its types???”. The answer is the antagonist types above.', 'From the slides', 'Enumerate'),
]
S2 = [
    {'t': 'qhead', 'tag': 'QUESTION 1 · Explain', 'meta': ['Slide 75'], 'h': md('Explain on a pharmacological basis: newborn infants, especially premature infants, are more susceptible to drugs and need lower doses.')},
    C([('01', 'Hepatic enzymes', '**Underdevelopment** of many hepatic microsomal enzymes that detoxify drugs.'),
       ('02', 'Renal excretion', '**Reduced renal excretion** of drugs due to low glomerular filtration.'),
       ('03', 'Plasma proteins', '**Lower total plasma protein** levels.'),
       ('04', 'Blood–brain barrier', '**Immaturity** of the blood–brain barrier (BBB).')], cols=4),
    Q('السؤال ده مهم جداً وتكتبوا الأربع حاجات اللي عندهم فيهم Immaturity'),
    {'t': 'qhead', 'tag': 'QUESTION 2 · Explain', 'meta': ['From the slides'], 'h': md('Explain on a pharmacological basis: adult female patients need a lower dose than male patients.')},
    C([('01', 'More fatty tissue', 'Females contain **more fatty tissues**, which have a **low oxidation rate**.'),
       ('02', 'Sex hormones', '**Estrogens inhibit** hepatic microsomal enzymes, while **androgens stimulate** these enzymes.')]),
    Q('السببين يخلوا الفيميل محتاجة أقل من الدواء وتفهموهم كويس'),
    P('This exact question is the quiz at the end of the Pharmacodynamics 2 deck: “Explain on pharmacological basis: Female patients need less dose than male patients”.'),
]
S3 = [
    # page 10
    M('Absorption', 'The process by which drug proceeds from the **site of administration** to the **site of measurement (blood stream)** within the body. Necessary for the production of a therapeutic effect. **Exception: IV** administration (no absorption step).', 'Slide 8', 'Doctor: the definition is important'),
    N('Drug passage across cell membranes', '1. Simple diffusion (lipid diffusion)\n2. Filtration (aqueous diffusion): through aqueous channels\n3. Facilitated diffusion\n4. Active transport', 'Slide 9', 'Enumerate'),
    T('**Which of the following drugs needs intrinsic factor to be absorbed? → Vitamin B12 ✔**\nSpecific (patient) factor. The doctor said the other patient factors are “not a problem” (مش مشكلة): this one is.'),
    {'t': 'table', 'cap': md('GIT factors'), 'meta': ['Slide 13', 'Doctor: important, know them'], 'rows': [
        ['Factor', 'Effect on absorption'],
        ['↑ Gastric motility', md('more passage of the drug to the intestine → **more** absorption')],
        ['↑ Intestinal motility', md('**less** absorption (diarrhea decreases GI drug absorption)')],
        ['↓ Gastric pH (↑ acidity)', md('↑ absorption of **acidic** drugs, ↓ absorption of **basic** drugs')]]},
    H('ADME at a glance', 'From the slides'),
    D('adme'),
]
S3 += [
    # page 11
    H('Bioavailability & distribution'),
    M('Bioavailability ★★', 'The percentage (**fraction, F**) of the administered dose of a drug that reaches the **systemic circulation in the unchanged form** after any route of administration. **100% after IV**; variable after oral. 100 mg given orally, 70 mg absorbed unchanged → bioavailability **70%**.', 'Slide 14', 'Doctor: definition very important'),
    D('bioavail', 'F = amount reaching systemic circulation unchanged ÷ dose given'),
    T('Doctor’s MCQ: **Which route has 100% bioavailability?** subcutaneous · oral · rectal · **IV ✔**'),
    N('Distribution', 'Movement of drug from the **central compartment (blood)** to **peripheral compartments (tissues)** where the drug is present.', 'Slide 16', 'Doctor: definition important'),
    D('perfusion', 'Drugs go first to organs with rapid blood flow, then are redistributed to slowly perfused tissues.'),
    T('High vs low perfusion comes as MCQ. High: heart, kidney, liver, brain. Low: viscera, skin, fat.\nOrder of perfusion: **brain, liver, kidney > skeletal muscle > adipose tissue**. Fat is always last.'),
    N('Factors affecting distribution', 'Perfusion, tissue permeability, tissue binding, other drugs, plasma protein binding (more binding → **less** distribution).', 'From the slides', 'Low priority'),
    C([('', 'Other factors affecting absorption', '- **Physicochemical**: more fat soluble / higher lipid–water partition coefficient → more absorption.\n- **Formulation**: solutions absorbed better than suspensions; calcium, sulfate or lactate ↓ tetracycline absorption.\n- **Route**: IV > alveolar > sublingual > IM > SC > intestinal > rectal > skin.\n- **Shock** ↓ absorption; repeated SC insulin at one site ↓ absorption.', 'Low priority', 'From the slides'),
       ('', 'Barriers to distribution', '**Blood–brain barrier** · **Placental barrier** · **Blood–testis barrier**\nLipophilic drugs cross cell membranes readily; hydrophilic drugs must pass through slit junctions (fenestrations).', 'Low priority', 'From the slides')]),
    # page 12
    H('Protein binding & volume of distribution'),
    {'t': 'table', 'cap': md('Plasma protein binding'), 'meta': ['Slide 21'], 'rows': [
        ['Plasma protein', 'Binds'],
        [md('**Albumin**'), 'Acidic drugs'],
        [md('**α-1-acid glycoprotein**'), 'Basic drugs'],
        [md('**Globulins**'), 'e.g. thyroxine (and sex hormones)']],
     'foot': md('Albumin and glycoprotein: no examples needed. Globulin: remember **thyroxine**.')},
    D('binding', 'Displacement: higher-affinity drug → ↑ free fraction of the other → ↑ toxicity'),
    N('Displacement interactions', '- **NSAIDs** displace oral hypoglycemic agents → transient **hypoglycemia**.\n- **Sulfonamides** displace bilirubin → hyperbilirubinemia and **kernicterus** in infants.\n- **Sulfonamides** displace oral anticoagulants (dicoumarol) → **bleeding**.', 'From the slides'),
    {'t': 'must', 'h': md('Apparent volume of distribution (Vd) ★★'), 'meta': ['Slides 25, 27', 'Doctor: definition + equation very important'],
     'b': md('A measure of drug distribution: the volume of biological fluids required to contain the **total amount of the drug (Q)** at the same concentration as that in **plasma (Cp)**.'),
     'formula': ['Vd', 'Q (amount of drug in the body / dose)', 'Cp (drug concentration in plasma)']},
    N('Significance of Vd', '1. Measure of distribution and storage: **high Vd** → more uptake by tissues and **long half-life**.\n2. Measure of tissue uptake: **low Vd** → limited tissue uptake.\n3. Predicts hemodialysis: **high Vd drugs are NOT suitable** for removal by hemodialysis.', 'Enumerate'),
    D('vd', 'Worked example from the slide figure (Slide 25): total drug in body Q = 1000 mg, plasma concentration Cp = 50 mg/L → Vd = 1000 / 50 = **20 L**.'),
    C([('', 'Significance of plasma protein binding', '- Renders the drug inactive; acts as a reservoir; delays and prolongs action.\n- Limits distribution (e.g. BBB, placenta); ↓ hepatic metabolism and renal excretion.\n- Highly bound drugs cannot be cleared by hemodialysis.', 'Low priority', 'From the slides'),
       ('', 'Factors affecting Vd', '**Lipid/water partition coefficient** · **Plasma protein binding** · **Tissue affinity** · **Body mass** · **Uremia, cirrhosis**', 'Low priority', 'From the slides')]),
]
S3 += [
    # page 13
    H('Metabolism (biotransformation)', 'Slides 32, 33, 35'),
    N('Definition & sites', 'Changes that occur to drugs **after absorption until excretion**.\nSites: **mainly the liver**. Others: intestinal lumen and wall, lungs, plasma, skin and kidney.', 'Slide 32'),
    T('Doctor’s MCQ: **The main site of biotransformation is** kidney · brain · skin · **liver ✔**'),
    H('Phase I → Phase II, and the one exception', 'Slides 33, 35'),
    D('phases'),
    T('**In which drug does phase II precede phase I? → Isoniazid ✔**. It is first acetylated (phase II) → acetyl isoniazid → hydrolyzed to isonicotinic acid (phase I).'),
    Q('Phase I دايماً بتسبق Phase II ما عدا دواء واحد وهو Isoniazid بيحصل له Acetylation الأول وبعدين Hydrolysis... دي بتجي لكم في الأم سي كيو'),
    {'t': 'table', 'cap': md('Conjugation substrates'), 'meta': ['Low priority', 'Slide 35'], 'low': True, 'rows': [
        ['Drug', 'Conjugated with', 'Enzyme'],
        ['Morphine', 'Glucuronic acid', 'UDP-glucuronosyl transferase'],
        ['Sulfonamides', 'Acetic acid', 'N-acetyl transferase'],
        ['Salicylates', 'Glycine', 'Glycine N-acetyl transferase'],
        ['Catecholamines', 'Methyl group', 'Catechol-O-methyl transferase'],
        ['Paracetamol', 'Sulfate', 'Sulfotransferase']],
     'foot': md('Doctor: from this table only the isoniazid exception is required.')},
    # page 14
    H('Enzyme inducers vs inhibitors', 'Slide 37'),
    {'t': 'table', 'rows': [
        ['', 'A · Enzyme inducers', 'B · Enzyme inhibitors'],
        [md('**Mechanism**'), '↑ enzyme synthesis', 'Direct enzyme inhibition or damage'],
        [md('**Rate**'), 'Slow (delayed onset): after few days; reversible after 2–3 weeks', 'Fast (rapid onset)'],
        [md('**Examples**'), 'Phenobarbitone, Phenytoin, Carbamazepine, Rifampicin, Androgens, Smoking', 'Chloramphenicol, Erythromycin, Ciprofloxacin, Ketoconazole, Estrogen, Grapefruit'],
        [md('**Effect**'), '↓ activity of coadministered drugs, e.g. oral anticoagulants (→ thrombosis). Tolerance: phenobarbitone ↑ its own metabolism → tolerance to its sedative effect.', '↑ effect of coadministered drugs → toxicity (may be serious)']]},
    C([('', 'Inducers hook', '1 A, 2 P’s, 1 C, Rifampicin, Smoking'),
       ('', 'Inhibitors hook', '2 E’s, 2 C’s, Ketoconazole, Grapefruit')]),
    Q('يجي لك في الامتحان All of the following are enzyme inducers EXCEPT وتكون الإجابة Estrogen'),
    T('**All of the following are enzyme inducers EXCEPT:** androgen · phenobarbital · phenytoin · **estrogen ✔**. Androgens induce; estrogen inhibits.'),
    H('Excretion', 'Slides 42, 43'),
    C([('', 'Routes', '**Renal = main site**; also salivary glands, bile, skin, lungs, breast milk.\nActive tubular secretion (from the slides): **OAT** for weak acids (penicillin); **OCT** for weak bases (amphetamine).'),
       ('', 'Suppress lactation (3)', '**Bromocriptine** · **Female sex hormones** · **Nicotine**\nThe last three names on the breast-milk slide: they reduce milk.', 'Slide 43')]),
    T('**Main route of excretion:** brain · skin · saliva · **kidney ✔**'),
]
S3 += [
    # page 15
    H('Formulas you must write ★★', 'Slides 44, 46, 48, 50, 51'),
    {'t': 'must', 'h': md('Total body clearance (CL)'), 'meta': ['Slide 44', 'Doctor: may play with the equation form'],
     'b': md('Volume of fluid cleared from a drug per unit time.\nCL in ml/min · Cp = plasma concentration (mg/ml). **CL = CL kidney + CL other organs**.'), 'formula': ['CL', 'Rate of elimination', 'Cp']},
    {'t': 'must', 'h': md('Plasma half-life (t½)'), 'meta': ['Slides 46, 48', 'Doctor: equation word for word'],
     'b': md('Time required by the body to **reduce plasma concentration of a drug by 50%**.\nVd / CL = 1 / Ke (Ke = elimination rate constant).'), 'formula': ['t½', '0.693 × Vd', 'CL', '0.693', 'Ke']},
    N('Importance of t½', '1. **Dosage interval (T)**: every t½ is accepted for most drugs.\n2. **Time to reach Css**: 4–5 t½ (1st order).\n3. **Drug toxicity**: prolonged t½ → accumulation and toxicity.', 'Enumerate'),
    {'t': 'note', 'h': md('Maintenance dose'), 'meta': ['From the slides'], 'eq': 'Maintenance dose = CL × Css', 'b': md('Clearance is used to calculate the maintenance dose.')},
    D('halflife', 'Half-life decay: each t½ halves the plasma level.'),
    D('css', 'Css build-up (first order): 50% · 75% · ~95% at 1, 2, 4 t½. *87.5% at 3 t½ is calculated, not on the slide.'),
    C([('', 'Steady state (Css)', 'Plasma concentration at which **rate of absorption = rate of elimination**. Reached after **4–5 t½**. **First order → has Css; zero order → no Css.**', 'Slide 50'),
       ('', 'First vs zero order', '**First order**: a constant **fraction (%)** of the drug is eliminated per unit time.\n**Zero order**: a constant **amount (mg)** is eliminated per unit time.', 'Slide 51', 'Doctor: definitions only')]),
    T('Dosage interval **T > t½** → level falls below therapeutic → **treatment failure**.\n**T < t½ → accumulation & toxicity.**'),
]
S4 = [
    # page 16
    C([('', 'Mechanisms of drug action', '1. **Physical**: adsorption, e.g. kaolin and pectin in diarrhea.\n2. **Chemical**: neutralization of hyperacidity by antacids.\n3. **Interference with cell division**: cytotoxic drugs.\n4. **Inhibition of enzymes**: cholinesterase inhibitors.\n5. **Interference with metabolic pathways**: sulfonamides vs PABA (bacteria).\n6. **Action on cell receptors**: the most common.', 'Low priority', 'From the slides', 'Doctor: understand only'),
       ('', 'Receptor theories', '**Occupational theory**: response depends on the **number of receptors occupied**.\n**Rate theory**: response depends on the **rate of association and dissociation** with the receptor.', 'Low priority', 'Doctor: understand only')]),
    {'t': 'note', 'h': md('Elderly dose'), 'meta': ['Low priority', 'From the slides'], 'b': '', 'pies': [['Adult', 'full dose', 1], ['60–80 y', '¾ adult dose', .75], ['> 80 y', '½ adult dose', .5]]},
    C([('', 'Female patients', '- **Menstruation**: avoid salicylates (increase bleeding).\n- **Pregnancy**: avoid teratogenic drugs and uterine stimulants.\n- **Labor**: avoid morphine (respiratory depression of fetus).', 'Low priority', 'From the slides'),
       ('', 'Time of administration', '- **Irritant drugs** after meals.\n- **Ephedrine** (CNS stimulant): not at night (insomnia).\n- **Sedating antihistamines**: not in the daytime.', 'Low priority', 'From the slides'),
       ('', 'Route & disease', '- **Magnesium sulfate**: orally = purgative; IV = CNS depression.\n- **Shock / heart failure**: SC drug effect delayed.\n- **Renal or hepatic impairment**: reduce the dose.', 'Low priority', 'From the slides')], cols=3),
    P('**Practical exam only** (في العملي بس): the doctor cancelled the slide diagrams for the written exam. The figures in this guide are redrawn only to help you understand.'),
]
S5 = [
    H('Short essays'),
    {'t': 'table', 'cap': md('Habituation vs addiction'), 'rows': [
        ['', 'Habituation', 'Addiction'],
        ['Dependence', 'Psychological only', 'Psychological + physical'],
        ['Sudden stop', 'Short emotional distress, no physical disturbance', 'Severe withdrawal / abstinence syndrome'],
        ['Examples', 'Tobacco, coffee, tea', 'Morphine, heroin, barbiturates, alcohol']]},
    {'t': 'table', 'cap': md('Idiosyncrasy vs hypersensitivity'), 'rows': [
        ['', 'Idiosyncrasy', 'Hypersensitivity'],
        ['Cause', 'Genetic abnormality', 'Antigen–antibody reaction'],
        ['Exposure', 'Occurs on the 1st exposure', 'May have a history of previous exposure'],
        ['Examples', 'Succinylcholine apnea, malignant hyperthermia, G-6-PD hemolysis', 'Penicillin']]},
    C([('E3', 'Why newborns need lower doses', 'Write the four immaturities: hepatic microsomal enzymes · low GFR (renal excretion) · lower plasma proteins · immature BBB. *Full answer → Essay Questions*'),
       ('E4', 'Why females need lower doses', 'Two reasons: more fatty tissue (low oxidation rate) · estrogens inhibit, androgens stimulate hepatic microsomal enzymes. *Full answer → Essay Questions*')]),
    H('Last-minute ★ checklist'),
    {'t': 'check', 'items': [[md(a), b] for a, b in [
        ('PK vs PD definitions', 1), ('Receptor definition', 1), ('4 receptor classes + examples', 1), ('Affinity · intrinsic activity · efficacy · potency', 1),
        ('ED50 · TD50 · LD50 · TI = LD50/ED50', 1), ('Agonist / antagonist / partial agonist table', 1), ('Competitive vs non-competitive (definition)', 1),
        ('Tolerance, tachyphylaxis (ephedrine)', 1), ('Intolerance · idiosyncrasy · hypersensitivity', 1), ('Habituation vs addiction', 1),
        ('Newborn: 4 reasons', 2), ('Female: 2 reasons', 2), ('Absorption definition + 4 ways', 3), ('Intrinsic factor → B12; GIT factors', 3),
        ('Bioavailability (IV = 100%)', 3), ('Distribution + high/low perfusion', 3), ('Albumin · glycoprotein · globulin', 3), ('Vd = Q/Cp + 3 significances', 3),
        ('Main site = liver; isoniazid exception', 3), ('Inducers vs inhibitors (EXCEPT estrogen)', 3), ('Kidney = main route; 3 lactation suppressants', 3),
        ('CL = rate of elimination / Cp', 3), ('t½ definition, 3 importances, 0.693 × Vd/CL', 3), ('Css in 4–5 t½; first vs zero order', 3)]]},
    P('**References.** Lecture decks: Pharmacodynamics 1, Pharmacodynamics 2, Pharmacokinetics 1, Pharmacokinetics 2 · Dr. Manar’s emphasized-points notes · the doctor’s recorded revision · *Lippincott Illustrated Reviews: Pharmacology*, 8th ed. · *Katzung Basic & Clinical Pharmacology*, 15th ed.'),
]

OUT = {'phar': {'title': 'Pharmacology · Pharmacodynamics & Pharmacokinetics', 'credit': 'Designed and compiled by Mohamed Ellayet',
    'intro': md('Dr. Manar’s emphasized points · exact definitions · formulas · MCQ traps'),
    'secs': [
        {'name': 'Must Memorize', 'ar': 'احفظوه صم', 'kind': 'must', 'sub': md('Definitions, classes and lists the doctor asked for word for word. Learn each one exactly as written.'), 'blocks': S1},
        {'name': 'Essay Questions', 'ar': 'أسئلة مقالي', 'kind': 'essay', 'sub': md('Two “explain” questions the doctor flagged. Write every point; each one is a mark.'), 'blocks': S2},
        {'name': 'MCQ Tricky Points', 'ar': 'تركة امتحان', 'kind': 'mcq', 'sub': md('Pharmacokinetics and formulas: where the doctor’s MCQs come from. Learn the exception in every topic.'), 'blocks': S3},
        {'name': 'Conceptual Reading', 'ar': 'افهموها بس', 'kind': 'concept', 'sub': md('Understand-only material. Read it once; it supports the definitions but is low priority for memorizing.'), 'blocks': S4},
        {'name': 'Essays & checklist', 'ar': 'المراجعة الأخيرة', 'kind': 'final', 'sub': md('Comparison tables for short essays, then tick off the last-minute checklist.'), 'blocks': S5},
    ]}}

if __name__ == '__main__':
    json.dump(OUT, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('blocks', sum(len(s['blocks']) for s in OUT['phar']['secs']))
