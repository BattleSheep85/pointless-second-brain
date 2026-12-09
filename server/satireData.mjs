// 100% fictional, satirical hustle-bro / cryptobro / SMMA agency / dropshipping data.
// Zero real personal info, zero real hostnames, zero real filesystem or OS reads.

const RAW_ASSETS = [
  // CRYPTO
  {
    id: 'asset:solana-alpha',
    label: 'Solana Alpha Bot',
    category: 'crypto',
    runsOn: 'Dubai Low-Latency RPC',
    summary: 'Front-runs 0.0001 SOL memecoins using proprietary Fibonacci astrology.',
    openIssues: 14,
    closedIssues: 42,
    samples: [
      'Rename sudden liquidity exit to "Community Redistribution Event"',
      'Add glowing green candle overlay even when chart is -88%',
      'Auto-tweet "Few understand this" every 19 minutes',
    ],
    commits: [
      { date: '2026-12-08', hash: 'a1f90c', subject: 'feat: added 100x leverage confirmation bypass' },
      { date: '2026-12-07', hash: '9be21a', subject: 'chore: hid unrealized PnL tab behind Mindset mode' },
    ],
  },
  {
    id: 'asset:grind-token',
    label: '$GRIND Tokenomics',
    category: 'crypto',
    runsOn: 'Cayman DAO Multisig',
    summary: '94% team allocation locked in a "vibes-based" vesting smart contract.',
    openIssues: 9,
    closedIssues: 31,
    samples: [
      'Draft 48-page whitepaper using 90% buzzwords and zero math',
      'Schedule Spaces call with 4 anonymous cartoon-animal avatars',
    ],
    commits: [{ date: '2026-12-08', hash: 'c774d1', subject: 'docs: replaced roadmap with "Phase 3: Global Reserve Currency"' }],
  },
  {
    id: 'asset:perps-100x',
    label: '100x Perps Engine',
    category: 'crypto',
    runsOn: 'Offshore Quant Node',
    summary: 'Automated liquidation speedrun disguised as an institutional quant desk.',
    openIssues: 11,
    closedIssues: 19,
    samples: ['Enable 125x cross-margin on weekend memecoin pairs', 'Auto-mute margin call alerts during cold plunge'],
    commits: [{ date: '2026-12-08', hash: 'e331f0', subject: 'perf: reduced time-to-liquidation to 420ms' }],
  },
  {
    id: 'asset:whale-radar',
    label: 'Whale Wallet Radar',
    category: 'crypto',
    runsOn: 'Singapore RPC Mesh',
    summary: 'Tracks 6 influencers buying their own tokens across 40 burner wallets.',
    openIssues: 7,
    closedIssues: 28,
    samples: ['Alert Telegram VIP group 4 seconds after insider entry'],
    commits: [{ date: '2026-12-07', hash: '4a8d22', subject: 'feat: added sirens for any wallet over $10k' }],
  },
  {
    id: 'asset:defi-yield',
    label: 'DeFi Yield Arbitrage',
    category: 'crypto',
    runsOn: 'Alpha Vault v4',
    summary: 'Promises 48,000% APY paid exclusively in a second, even less real token.',
    openIssues: 6,
    closedIssues: 15,
    samples: ['Add compounding calculator that projects $100 -> $4.2B in 90 days'],
    commits: [{ date: '2026-12-06', hash: 'f901b3', subject: 'fix: capped APY display at 999,999% to prevent overflow' }],
  },
  {
    id: 'asset:airdrop-farm',
    label: 'Airdrop Farm v7',
    category: 'crypto',
    runsOn: 'Miami Sybil Cluster',
    summary: 'Clicks testnet faucet buttons across 200 browser profiles for $14 in points.',
    openIssues: 12,
    closedIssues: 54,
    samples: ['Rotate residential proxies before snapshot rumor'],
    commits: [{ date: '2026-12-07', hash: '7d12e8', subject: 'feat: automated daily GM check-in streak' }],
  },
  {
    id: 'asset:mev-sandwich',
    label: 'MEV Sandwich Bot',
    category: 'crypto',
    runsOn: 'Zurich Fiber Node',
    summary: 'Burns $400 in gas fees to capture $0.18 in decentralized arbitrage.',
    openIssues: 5,
    closedIssues: 11,
    samples: ['Tune slippage sniper threshold'],
    commits: [{ date: '2026-12-05', hash: 'b229c4', subject: 'refactor: renamed gas loss to "R&D expenditure"' }],
  },
  {
    id: 'asset:nft-penthouse',
    label: 'NFT Penthouse Pass',
    category: 'crypto',
    runsOn: 'IPFS Pinning Cloud',
    summary: 'JPEG membership card granting access to a Discord where nobody talks.',
    openIssues: 4,
    closedIssues: 22,
    samples: ['Tease "massive partnership" every Friday without naming anyone'],
    commits: [{ date: '2026-12-06', hash: '6c40a1', subject: 'feat: added gold border for Diamond Hands tier' }],
  },
  {
    id: 'asset:web3-dao',
    label: 'Web3 Mastermind DAO',
    category: 'crypto',
    runsOn: 'Snapshot Governance',
    summary: 'Decentralized committee that votes 99% yes on whatever the founder suggests.',
    openIssues: 8,
    closedIssues: 17,
    samples: ['Approve treasury allocation for "Bali Strategy Retreat"'],
    commits: [{ date: '2026-12-04', hash: '1f88a9', subject: 'docs: published Manifesto of Sovereign Builders' }],
  },
  {
    id: 'asset:memecoin-pad',
    label: 'Memecoin Launchpad',
    category: 'crypto',
    runsOn: 'Solana Mainnet',
    summary: 'One-click generator for dog-with-sunglasses tokens and AI-written lore.',
    openIssues: 16,
    closedIssues: 63,
    samples: ['Add bonding curve fireworks animation'],
    commits: [{ date: '2026-12-08', hash: 'd4129b', subject: 'feat: added instant "CTO Takeover" button' }],
  },
  {
    id: 'asset:copytrader',
    label: 'On-Chain Copytrader',
    category: 'crypto',
    runsOn: 'Alpha Engine',
    summary: 'Mirrors top leaderboard wallets exactly 12 blocks too late.',
    openIssues: 6,
    closedIssues: 14,
    samples: ['Filter out wash-trading bots'],
    commits: [],
  },
  {
    id: 'asset:dubai-tax',
    label: 'Dubai Tax Matrix',
    category: 'crypto',
    runsOn: 'Offshore HoldCo',
    summary: 'Spreadsheet proving 0% tax on $0 realized profit is peak financial engineering.',
    openIssues: 3,
    closedIssues: 12,
    samples: ['Book 3-day hotel stay to film "Why I Left The West" video'],
    commits: [{ date: '2026-12-08', hash: '8a01fe', subject: 'docs: synced 0% tax mindset affirmations' }],
  },

  // AGENCY / SMMA / COURSES
  {
    id: 'asset:smma-10x',
    label: 'SMMA 10x Scaling',
    category: 'agency',
    runsOn: 'GoHighLevel Clone',
    summary: 'Sells $5,000/mo retainers fulfilled by a $12/hr subcontractor and ChatGPT.',
    openIssues: 21,
    closedIssues: 88,
    samples: [
      'Replace "social media ads" with "AI Growth Infrastructure"',
      'Record Loom video pointing at an upward-sloping stock photo',
      'Send 1,500 "Quick question, {{FirstName}}" emails',
    ],
    commits: [{ date: '2026-12-08', hash: '5f19d0', subject: 'feat: bumped retainer tier from $3k to $7.5k/mo' }],
  },
  {
    id: 'asset:high-ticket',
    label: 'High-Ticket Closers',
    category: 'agency',
    runsOn: 'Zoom War Room',
    summary: 'Commission-only sales script with 19 ways to say "Put it on a credit card."',
    openIssues: 13,
    closedIssues: 47,
    samples: ['Add objection handler for "Let me ask my spouse"', 'Track ring-light brightness per call'],
    commits: [{ date: '2026-12-08', hash: '2c90b4', subject: 'feat: added 45-second awkward silence timer' }],
  },
  {
    id: 'asset:cold-dm',
    label: 'Cold DM Cannon',
    category: 'agency',
    runsOn: 'Miami Proxy Farm',
    summary: 'Sends "Love what you are building!" to 4,000 strangers per hour.',
    openIssues: 18,
    closedIssues: 95,
    samples: ['Auto-insert random fire emoji to look human', 'Rotate 35 burner accounts'],
    commits: [{ date: '2026-12-08', hash: '90fa33', subject: 'perf: scaled outreach to 12,000 DMs/day' }],
  },
  {
    id: 'asset:ai-wrapper',
    label: 'AI Wrapper SaaS',
    category: 'agency',
    runsOn: 'Edge Serverless',
    summary: '4-line system prompt wrapped in a neon gradient and sold as Enterprise OS ($497/mo).',
    openIssues: 15,
    closedIssues: 64,
    samples: [
      'Add "Quantum Reasoning" spinner that sleeps 4 seconds for perceived intelligence',
      'Put "Agentic" in the H1 headline 3 more times',
    ],
    commits: [{ date: '2026-12-08', hash: 'a8e11c', subject: 'feat: rebranded prompt box as Autonomous Workforce' }],
  },
  {
    id: 'asset:linkedin-ghost',
    label: 'LinkedIn Ghostwriter',
    category: 'agency',
    runsOn: 'Content Factory',
    summary: 'Generates 40 "What my broken toaster taught me about B2B SaaS" threads daily.',
    openIssues: 11,
    closedIssues: 71,
    samples: ['Enforce one-sentence paragraphs with dramatic line breaks', 'Auto-comment "Agree?" on own posts'],
    commits: [{ date: '2026-12-08', hash: '3e77a0', subject: 'feat: added "I fired my top performer" template' }],
  },
  {
    id: 'asset:fake-stripe',
    label: 'Stripe MRR Flexer',
    category: 'agency',
    runsOn: 'Inspect-Element Studio',
    summary: 'Renders crisp $142,800 MRR screenshots with zero refunds visible.',
    openIssues: 4,
    closedIssues: 29,
    samples: ['Add realistic upward hockey-stick curve generator'],
    commits: [{ date: '2026-12-07', hash: '71bc09', subject: 'feat: added mobile notification stack mockup' }],
  },
  {
    id: 'asset:webinar-timer',
    label: 'Webinar Urgency Timer',
    category: 'agency',
    runsOn: 'Evergreen Funnel',
    summary: 'Pre-recorded "LIVE" masterclass whose 04:59 countdown resets on every refresh.',
    openIssues: 7,
    closedIssues: 38,
    samples: ['Inject fake chat messages: "OMG Brad from Austin just joined!!"'],
    commits: [{ date: '2026-12-08', hash: 'f00412', subject: 'fix: ensured "Only 2 Spots Left" never hits 0' }],
  },
  {
    id: 'asset:course-courses',
    label: 'Course on Courses',
    category: 'agency',
    runsOn: 'Skool Enterprise',
    summary: 'Teaches beginners how to sell a course about teaching beginners to sell courses.',
    openIssues: 19,
    closedIssues: 82,
    samples: ['Record Module 12: Why You Do Not Need Results to Sell Results'],
    commits: [{ date: '2026-12-08', hash: '44d9e2', subject: 'feat: added Inner Circle Platinum upsell ($4,997)' }],
  },
  {
    id: 'asset:skool-997',
    label: 'Skool $997 Community',
    category: 'agency',
    runsOn: 'Skool Cloud',
    summary: 'Gamified leaderboard where members earn points by praising the founder.',
    openIssues: 9,
    closedIssues: 44,
    samples: ['Lock PDF checklist behind Level 7 engagement'],
    commits: [{ date: '2026-12-07', hash: 'bc31a7', subject: 'chore: bumped monthly tier to $997' }],
  },
  {
    id: 'asset:vsl-hook',
    label: 'VSL Hook Optimizer',
    category: 'agency',
    runsOn: 'ClickFunnels Grid',
    summary: 'Tests 80 variations of "Stop scrolling if you want to make $50k/mo while sleeping."',
    openIssues: 8,
    closedIssues: 36,
    samples: ['Add walking-and-talking-with-AirPods B-roll'],
    commits: [],
  },
  {
    id: 'asset:fractional-cto',
    label: 'Fractional AI CTO',
    category: 'agency',
    runsOn: 'Advisory Retainer',
    summary: 'Charges $15k/mo to attend one Tuesday call and say "Let us put an agent on that."',
    openIssues: 5,
    closedIssues: 21,
    samples: ['Update slide deck with 14 new MCP diagrams'],
    commits: [],
  },
  {
    id: 'asset:lead-magnet',
    label: 'Lead Magnet Factory',
    category: 'agency',
    runsOn: 'Comment-to-DM Bot',
    summary: 'Forces 9,000 people to comment "WEALTH" to receive a 2-page Notion template.',
    openIssues: 10,
    closedIssues: 53,
    samples: ['Auto-reply "Sent! Check DMs bro"'],
    commits: [{ date: '2026-12-07', hash: '09aa77', subject: 'feat: added comment-gate for Notion checklist' }],
  },

  // DROPSHIPPING
  {
    id: 'asset:posture-brace',
    label: 'Posture Brace 40x',
    category: 'dropship',
    runsOn: 'Shopify Store #14',
    summary: 'Sources $1.80 elastic strap from overseas, sells for $89.99 as "Neuro-Spine Pro."',
    openIssues: 14,
    closedIssues: 49,
    samples: ['Add 600 five-star reviews imported in 1 click', 'Hide 28-day shipping time in footer'],
    commits: [{ date: '2026-12-08', hash: 'e71a20', subject: 'chore: marked up $1.80 strap to $89.99 (LIMITED DROP)' }],
  },
  {
    id: 'asset:aliexpress-os',
    label: 'AliExpress Markup OS',
    category: 'dropship',
    runsOn: 'Auto-Fulfill Cloud',
    summary: 'Automatically scrapes viral gadgets and multiplies price by 18x with luxury serif fonts.',
    openIssues: 12,
    closedIssues: 33,
    samples: ['Auto-swap "plastic" for "aerospace-grade polymer" in descriptions'],
    commits: [{ date: '2026-12-07', hash: 'c5521f', subject: 'feat: added "As Seen On" fake press logo bar' }],
  },
  {
    id: 'asset:tiktok-spy',
    label: 'TikTok Viral Spy',
    category: 'dropship',
    runsOn: 'Ad-Scraper Cluster',
    summary: 'Clones winning 15-second gadget ads before the original dropshipper wakes up.',
    openIssues: 17,
    closedIssues: 61,
    samples: ['Auto-add robotic voiceover: "TikTok made me buy this"'],
    commits: [{ date: '2026-12-08', hash: '991df0', subject: 'feat: cloned 24 winning LED sunset lamp creatives' }],
  },
  {
    id: 'asset:ugc-avatars',
    label: 'UGC AI Avatar Farm',
    category: 'dropship',
    runsOn: 'Synthetic Studio',
    summary: 'Generates 300 synthetic testimonials holding a glowing bottle in a fake bathroom.',
    openIssues: 15,
    closedIssues: 40,
    samples: ['Fix six-finger hand artifacts on product closeups'],
    commits: [{ date: '2026-12-07', hash: '62ab88', subject: 'feat: rendered 120 AI unboxing hooks' }],
  },
  {
    id: 'asset:ghost-3pl',
    label: '3PL Ghost Fulfillment',
    category: 'dropship',
    runsOn: 'Shenzhen Webhook',
    summary: 'Emails "Your order is being hand-crafted!" while package sits in customs for 3 weeks.',
    openIssues: 9,
    closedIssues: 25,
    samples: ['Auto-reply to refund requests with 15% store credit'],
    commits: [],
  },
  {
    id: 'asset:led-empire',
    label: 'LED Strip Empire',
    category: 'dropship',
    runsOn: 'Shopify Store #09',
    summary: 'One-product store selling $4 RGB strips as "Circadian Ambience Architecture."',
    openIssues: 6,
    closedIssues: 31,
    samples: ['Launch Q4 "Founder Bundle" 3-pack upsell'],
    commits: [],
  },
  {
    id: 'asset:winning-radar',
    label: 'Winning Product Radar',
    category: 'dropship',
    runsOn: 'Trend Engine',
    summary: 'Flags mini pancake makers and galaxy projectors with 99.4% confidence.',
    openIssues: 11,
    closedIssues: 42,
    samples: ['Add "Saturation Score" dial that always reads LOW'],
    commits: [],
  },
  {
    id: 'asset:meta-scaler',
    label: 'Meta Ad Scaler v9',
    category: 'dropship',
    runsOn: 'Ad Manager API',
    summary: 'Duplicates ad sets 12 times at midnight and calls it "algorithmic media buying."',
    openIssues: 13,
    closedIssues: 55,
    samples: ['Celebrate 11.4x ROAS (before COGS, returns, and ad spend)'],
    commits: [{ date: '2026-12-08', hash: '31fe90', subject: 'perf: scaled daily spend to $4,200 on sunset lamp' }],
  },
  {
    id: 'asset:one-product',
    label: 'One-Product Funnel',
    category: 'dropship',
    runsOn: 'Checkout Upsell',
    summary: 'Stacks 4 pre-checked warranty & VIP shipping add-ons at checkout.',
    openIssues: 8,
    closedIssues: 27,
    samples: ['Add fake "47 people viewing this right now" ticker'],
    commits: [],
  },
  {
    id: 'asset:pod-mugs',
    label: 'Print-On-Demand Mugs',
    category: 'dropship',
    runsOn: 'Passive Income Grid',
    summary: 'Uploads 10,000 AI-generated "Hustle Harder" mug designs per afternoon.',
    openIssues: 5,
    closedIssues: 19,
    samples: ['Auto-generate Etsy SEO tags'],
    commits: [],
  },

  // MINDSET / MASTER OF THE UNIVERSE
  {
    id: 'asset:cold-plunge',
    label: '4AM Cold Plunge',
    category: 'mindset',
    runsOn: 'Biohack Hub',
    summary: 'If you sit in cold water and do not film it in 4K, did your dopamine even spike?',
    openIssues: 6,
    closedIssues: 412,
    samples: ['Verify tripod angle captures shivering + sunrise', 'Log 38F immersion to X thread'],
    commits: [{ date: '2026-12-08', hash: '4a4000', subject: 'chore: logged day 412 of 4AM ice bath streak' }],
  },
  {
    id: 'asset:lambo-math',
    label: 'Lambo Lease Math',
    category: 'mindset',
    runsOn: 'LLC Write-Off Engine',
    summary: 'Proves a $4,800/mo exotic lease is "basically free" because of content ROI.',
    openIssues: 4,
    closedIssues: 18,
    samples: ['Classify steering-wheel wrist shots as marketing expense'],
    commits: [],
  },
  {
    id: 'asset:dopamine-detox',
    label: 'Dopamine Detox v4',
    category: 'mindset',
    runsOn: 'Monk Mode OS',
    summary: 'Stares at a blank wall for 14 minutes, then posts a 22-tweet thread about it.',
    openIssues: 7,
    closedIssues: 29,
    samples: ['Eliminate fun; maximize dashboard staring'],
    commits: [],
  },
  {
    id: 'asset:red-light',
    label: 'Red Light Biohack',
    category: 'mindset',
    runsOn: 'Longevity Stack',
    summary: 'Baths mitochondria in 850nm photons while taking 19 unpronounceable nootropics.',
    openIssues: 5,
    closedIssues: 34,
    samples: ['Sync smart ring readiness score with morning tweet'],
    commits: [],
  },
  {
    id: 'asset:stoic-scraper',
    label: 'Stoic Quote Scraper',
    category: 'mindset',
    runsOn: 'Wisdom Bot',
    summary: 'Rewrites Marcus Aurelius quotes to be about SaaS churn and cold calling.',
    openIssues: 8,
    closedIssues: 51,
    samples: ['Attribute random hustle quotes to Seneca'],
    commits: [{ date: '2026-12-07', hash: '88cc12', subject: 'feat: paired stoic statue background with phonk beat' }],
  },
  {
    id: 'asset:network-worth',
    label: 'Network Is Net Worth',
    category: 'mindset',
    runsOn: 'Miami Mastermind',
    summary: 'Pays $25,000 to sit in a circle with 14 other guys selling the same mastermind.',
    openIssues: 9,
    closedIssues: 24,
    samples: ['Book group photo on rented yacht'],
    commits: [],
  },
  {
    id: 'asset:10x-calc',
    label: '10x Rule Calculator',
    category: 'mindset',
    runsOn: 'Manifestation Core',
    summary: 'Multiplies every realistic goal by 10x and every timeline by 0.1x.',
    openIssues: 3,
    closedIssues: 16,
    samples: ['Update 2027 target from $10M to $100M ARR'],
    commits: [],
  },
  {
    id: 'asset:monk-mode',
    label: 'Monk Mode Protocol',
    category: 'mindset',
    runsOn: 'Deep Work Vault',
    summary: '90 days of zero distractions except checking Stripe, X analytics, and DexScreener.',
    openIssues: 6,
    closedIssues: 38,
    samples: ['Post daily "Day 14 of Monk Mode" selfie'],
    commits: [],
  },
  {
    id: 'asset:podcast-clips',
    label: 'Podcast Clip Empire',
    category: 'mindset',
    runsOn: 'Opus Clip Farm',
    summary: 'Interviews self into an unplugged Shure SM7B mic and clips it into 900 Reels.',
    openIssues: 14,
    closedIssues: 77,
    samples: ['Add yellow bouncing captions + subway gameplay split-screen'],
    commits: [{ date: '2026-12-08', hash: '7e21bb', subject: 'feat: auto-cut 60s viral clips from empty studio' }],
  },
  {
    id: 'asset:private-jet',
    label: 'Private Jet Empty-Leg',
    category: 'mindset',
    runsOn: 'Status Optics',
    summary: 'Books 45-minute hangar photo shoot on a parked Cessna to signal generational wealth.',
    openIssues: 4,
    closedIssues: 12,
    samples: ['Pack 3 wardrobe changes for 6 months of jet content'],
    commits: [],
  },
  {
    id: 'asset:attention-flywheel',
    label: 'Attention Flywheel',
    category: 'mindset',
    runsOn: 'Algorithm Core',
    summary: 'Converts rage-bait engagement into newsletter signups into $997 Skool recurring MRR.',
    openIssues: 12,
    closedIssues: 68,
    samples: ['Ship controversial take: "Reading books is for brokies"'],
    commits: [{ date: '2026-12-08', hash: 'f190ae', subject: 'feat: linked rage-bait hook directly to VSL funnel' }],
  },
  {
    id: 'asset:master-universe',
    label: 'Master of the Universe',
    category: 'mindset',
    runsOn: 'Apex Cortex',
    summary: 'Central command hub for 10x leverage, asymmetric upside, and total cognitive sovereignty.',
    openIssues: 10,
    closedIssues: 99,
    samples: ['Add 3 more spinning 3D graphs to justify $299/mo subscription'],
    commits: [{ date: '2026-12-08', hash: 'ff00ff', subject: 'feat: achieved 99.98% Vibe Resonance coherence' }],
  },
];

const FAKE_STACKS = [
  { id: 1, name: 'stripe-flex-ui', status: 1, featured: true, role: 'Synthetic MRR screenshot engine' },
  { id: 2, name: 'cold-dm-cannon', status: 1, featured: true, role: 'Automated 12k/day outreach swarm' },
  { id: 3, name: 'skool-upsell-bot', status: 1, featured: true, role: 'Inner Circle $4,997 funnel router' },
  { id: 4, name: 'sol-sniper-v9', status: 1, featured: true, role: 'Memecoin bonding-curve sniper' },
  { id: 5, name: 'ugc-avatar-farm', status: 1, featured: true, role: 'Synthetic TikTok testimonial renderer' },
  { id: 6, name: 'webinar-timer-loop', status: 1, featured: true, role: 'Perpetual 04:59 fake urgency server' },
  { id: 7, name: 'linkedin-slop-gen', status: 1, featured: true, role: 'B2B thought-leadership thread factory' },
  { id: 8, name: 'clip-farm-orchestrator', status: 1, featured: true, role: '900x/day podcast reel slicer' },
  { id: 9, name: 'aliexpress-rebrander', status: 1, featured: false, role: '40x luxury product copywriter' },
  { id: 10, name: 'dubai-holdco-ledger', status: 1, featured: false, role: '0% tax mindset spreadsheet API' },
  { id: 11, name: 'whales-telegram-vip', status: 1, featured: false, role: 'Paid alpha signal broadcaster' },
  { id: 12, name: 'notion-template-gate', status: 1, featured: false, role: 'Comment "WEALTH" DM trigger' },
  { id: 13, name: 'biohack-telemetry', status: 1, featured: false, role: 'Ice bath & red-light streak tracker' },
  { id: 14, name: 'rag-wrapper-pro', status: 1, featured: false, role: 'Enterprise AI OS ($497/mo wrapper)' },
];

const FAKE_ENDPOINTS = [
  { id: 1, name: 'DUBAI-HOLDCO-01', status: 1, running: 8, stopped: 0, stacks: 8, cpus: 32, memGB: 128.0 },
  { id: 2, name: 'CAYMAN-ALPHA-NODE', status: 1, running: 4, stopped: 0, stacks: 4, cpus: 16, memGB: 64.0 },
  { id: 3, name: 'MIAMI-CLIP-FARM', status: 1, running: 2, stopped: 0, stacks: 2, cpus: 24, memGB: 96.0 },
];

const FAKE_TIMERS = [
  { unit: '4am-ice-bath.timer', label: '4am-ice-bath', left: '14min', leftMinutes: 14, passed: '23h ago' },
  { unit: 'dm-500-founders.timer', label: 'dm-500-founders', left: '28min', leftMinutes: 28, passed: '32min ago' },
  { unit: 'post-stripe-ss.timer', label: 'post-stripe-ss', left: '45min', leftMinutes: 45, passed: '5h ago' },
  { unit: 'reset-webinar-timer.timer', label: 'reset-webinar-timer', left: '4min 59s', leftMinutes: 5, passed: '1s ago' },
  { unit: 'record-lambo-reel.timer', label: 'record-lambo-reel', left: '1h 12m', leftMinutes: 72, passed: '1d ago' },
  { unit: 'lions-mane-dose.timer', label: 'lions-mane-dose', left: '2h 05m', leftMinutes: 125, passed: '6h ago' },
  { unit: 'podcast-clip-farm.timer', label: 'podcast-clip-farm', left: '3h 30m', leftMinutes: 210, passed: '2h ago' },
  { unit: 'hike-skool-price.timer', label: 'hike-skool-price', left: '6h 00m', leftMinutes: 360, passed: '7d ago' },
  { unit: 'launch-meme-presale.timer', label: 'launch-meme-presale', left: '8h 15m', leftMinutes: 495, passed: '3d ago' },
  { unit: 'buy-bluecheck.timer', label: 'buy-bluecheck', left: '12h 00m', leftMinutes: 720, passed: '29d ago' },
  { unit: 'cold-email-blast.timer', label: 'cold-email-blast', left: '19min', leftMinutes: 19, passed: '41min ago' },
  { unit: 'manifest-100m-exit.timer', label: 'manifest-100m-exit', left: '35min', leftMinutes: 35, passed: '1h ago' },
];

export function scrubText(input) {
  if (!input) return '';
  return String(input).replace(/\s+/g, ' ').trim();
}

export function buildSatireBrainData(thoughts = []) {
  const projectNodes = RAW_ASSETS.map((a) => ({
    id: a.id,
    label: a.label,
    kind: 'project',
    category: a.category,
    summary: a.summary,
    runsOn: a.runsOn,
    localPath: `empire/${a.category}/${a.id.replace('asset:', '')}`,
    openIssues: a.openIssues,
    closedIssues: a.closedIssues,
    issueSamples: a.samples,
    recentCommits: a.commits.map((c) => ({
      ...c,
      projectId: a.id,
      projectLabel: a.label,
    })),
    tags: [a.category, '10x', 'monetized'],
    featuredIn3D: true,
    activityScore: 1.4 + Math.min(3.2, a.openIssues * 0.14 + a.commits.length * 0.5),
  }));

  const stackNodes = FAKE_STACKS.map((st) => ({
    id: `stack:${st.name}`,
    label: st.name,
    kind: 'stack',
    category: 'empire',
    summary: st.role,
    runsOn: `DUBAI-HOLDCO-01 (Funnel #${st.id})`,
    openIssues: 0,
    closedIssues: 0,
    issueSamples: [],
    recentCommits: [],
    tags: ['empire', 'funnel', 'active'],
    featuredIn3D: st.featured,
    activityScore: st.featured ? 2.4 : 1.2,
  }));

  const thoughtNodes = thoughts.map((t) => ({
    id: t.id,
    label: scrubText(t.label),
    kind: 'thought',
    category: 'thought',
    summary: scrubText(t.note || 'Captured alpha fragment.'),
    openIssues: 0,
    closedIssues: 0,
    issueSamples: [],
    recentCommits: [],
    tags: Array.isArray(t.tags) && t.tags.length > 0 ? t.tags : ['thought', 'alpha'],
    featuredIn3D: true,
    activityScore: 2.5,
    createdAt: t.createdAt,
  }));

  const nodes = [...projectNodes, ...stackNodes, ...thoughtNodes];
  const nodeIds = new Set(nodes.map((n) => n.id));
  const edges = [];
  const edgeKeys = new Set();

  const addEdge = (a, b, kind) => {
    if (a === b || !nodeIds.has(a) || !nodeIds.has(b)) return;
    const k = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (edgeKeys.has(k)) return;
    edgeKeys.add(k);
    edges.push({ source: a, target: b, kind });
  };

  // Category rings
  const byCat = new Map();
  for (const n of projectNodes) {
    const arr = byCat.get(n.category) || [];
    arr.push(n);
    byCat.set(n.category, arr);
  }
  for (const group of byCat.values()) {
    for (let i = 0; i < group.length; i++) {
      addEdge(group[i].id, group[(i + 1) % group.length].id, 'cluster');
      if (group.length > 3 && i % 2 === 0) {
        addEdge(group[i].id, group[(i + 2) % group.length].id, 'cluster');
      }
    }
  }

  // Cross-empire funnel links
  const crossLinks = [
    ['asset:solana-alpha', 'stack:sol-sniper-v9'],
    ['asset:cold-dm', 'stack:cold-dm-cannon'],
    ['asset:skool-997', 'stack:skool-upsell-bot'],
    ['asset:fake-stripe', 'stack:stripe-flex-ui'],
    ['asset:ugc-avatars', 'stack:ugc-avatar-farm'],
    ['asset:webinar-timer', 'stack:webinar-timer-loop'],
    ['asset:linkedin-ghost', 'stack:linkedin-slop-gen'],
    ['asset:podcast-clips', 'stack:clip-farm-orchestrator'],
    ['asset:ai-wrapper', 'asset:smma-10x'],
    ['asset:attention-flywheel', 'asset:course-courses'],
    ['asset:master-universe', 'asset:dubai-tax'],
    ['asset:master-universe', 'asset:10x-calc'],
    ['asset:master-universe', 'asset:ai-wrapper'],
    ['asset:posture-brace', 'asset:tiktok-spy'],
    ['asset:memecoin-pad', 'asset:grind-token'],
  ];
  for (const [a, b] of crossLinks) addEdge(a, b, 'stack');

  const featStacks = stackNodes.filter((s) => s.featuredIn3D);
  for (let i = 0; i < featStacks.length; i++) {
    addEdge(featStacks[i].id, featStacks[(i + 1) % featStacks.length].id, 'host');
  }

  const anchors = [
    'asset:master-universe',
    'asset:solana-alpha',
    'asset:smma-10x',
    'asset:posture-brace',
    'asset:cold-plunge',
    'asset:ai-wrapper',
  ];
  thoughtNodes.forEach((t, idx) => {
    addEdge(t.id, anchors[idx % anchors.length], 'assoc');
    addEdge(t.id, anchors[(idx + 2) % anchors.length], 'assoc');
  });

  const recentCommits = projectNodes
    .flatMap((p) => p.recentCommits)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  // Synthetic 30-day hockey-stick engagement velocity
  const now = Date.now();
  const commitVelocity = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(now - (29 - i) * 86_400_000).toISOString().slice(0, 10);
    const wave = Math.round(3 + (i / 29) * 11 + Math.abs(Math.sin(i * 1.4)) * 7);
    return { day: d, count: wave };
  });

  const totalOpenIssues = projectNodes.reduce((s, n) => s + n.openIssues, 0);
  const totalClosedIssues = projectNodes.reduce((s, n) => s + n.closedIssues, 0);

  return {
    generatedAt: new Date().toISOString(),
    nodes,
    edges,
    recentCommits,
    commitVelocity,
    timers: [...FAKE_TIMERS].sort((a, b) => a.leftMinutes - b.leftMinutes),
    clusters: {
      capturedAt: new Date().toISOString(),
      endpoints: FAKE_ENDPOINTS,
      stacks: FAKE_STACKS,
    },
    stats: {
      totalProjects: projectNodes.length,
      totalStacks: stackNodes.length,
      totalThoughts: thoughtNodes.length,
      totalOpenIssues,
      totalClosedIssues,
      machineOpenIssues: 7,
      activeTimers: FAKE_TIMERS.length,
      runningContainers: 14,
      totalContainers: 14,
      dirtyRepos: 7,
      dirtyRepoNames: [
        'solana-alpha',
        'ai-wrapper-saas',
        'posture-brace-40x',
        'course-on-courses',
        'skool-997',
        'cold-dm-cannon',
        'dubai-tax-matrix',
      ],
    },
    machineIssues: [
      '7 high-ticket leads have not been double-texted in 4 hours',
      'Fake Stripe MRR screenshot still shows last month ($118K -> update to $142K)',
      'Webinar countdown timer briefly hit 00:01 before resetting',
    ],
  };
}

export function buildSatireTelemetry() {
  const t = Date.now() / 1000;
  const cores = Array.from({ length: 12 }, (_, i) => {
    const v = 52 + Math.sin(t * 0.9 + i * 0.85) * 28 + Math.cos(t * 1.7 + i) * 12;
    return Number(Math.max(12, Math.min(99, v)).toFixed(1));
  });
  const cpuTotal = Number((cores.reduce((a, b) => a + b, 0) / cores.length).toFixed(1));
  const gpuBusyPct = Math.round(78 + Math.sin(t * 0.6) * 14);
  const vramUsedGB = Number((18.6 + Math.sin(t * 0.4) * 1.8).toFixed(1));
  const memUsedPct = Number((74.2 + Math.sin(t * 0.35) * 3.5).toFixed(1));

  return {
    timestamp: Date.now(),
    hostname: 'APEX-MIND-01',
    cpuModel: 'QUANTUM GRINDSET CORE v9 (12X LEVERAGE)',
    cpuTotal,
    cpuCores: cores,
    memUsedPct,
    memUsedGB: Number(((memUsedPct / 100) * 128).toFixed(1)),
    memTotalGB: 128,
    netRxKBps: Number((420 + Math.abs(Math.sin(t * 1.2)) * 880).toFixed(1)),
    netTxKBps: Number((1850 + Math.abs(Math.cos(t * 0.8)) * 2400).toFixed(1)),
    loadAvg: [10.0, 11.4, 9.97],
    uptimeSeconds: 412 * 86400 + 4 * 3600 + Math.floor(t % 3600),
    gpuBusyPct,
    vramUsedGB,
    vramTotalGB: 24.0,
    diskUsedGB: 847,
    diskTotalGB: 1000,
    diskUsedPct: 85,
    activeSockets: 420 + Math.floor(Math.abs(Math.sin(t * 0.5)) * 69),
    topProcesses: [
      { name: 'cold-dm-blaster', cpu: Number((62 + Math.sin(t) * 9).toFixed(1)), mem: 14.2 },
      { name: 'sol-sniper-v9', cpu: Number((44 + Math.cos(t * 1.3) * 8).toFixed(1)), mem: 9.8 },
      { name: 'skool-upsell-bot', cpu: Number((29 + Math.sin(t * 0.7) * 5).toFixed(1)), mem: 6.4 },
      { name: 'linkedin-slop-gen', cpu: Number((21 + Math.cos(t * 0.9) * 4).toFixed(1)), mem: 5.1 },
      { name: 'dropship-scaler', cpu: Number((14 + Math.sin(t * 1.1) * 3).toFixed(1)), mem: 3.9 },
    ],
    sensors: {
      gpuEdge: Number((64 + Math.sin(t * 0.5) * 4).toFixed(1)),
      gpuJunction: Number((74 + Math.sin(t * 0.5) * 5).toFixed(1)),
      gpuMem: Number((81 + Math.cos(t * 0.4) * 3).toFixed(1)),
      gpuFanRpm: Math.round(2400 + Math.sin(t * 0.6) * 240),
      gpuWatts: Number((215 + Math.sin(t * 0.8) * 28).toFixed(1)),
      gpuVdd: 1.18,
      nvmeTemp: Number((46 + Math.sin(t * 0.3) * 2).toFixed(1)),
      ramTemp: 38.0,
      nicTemp: 44.0,
    },
  };
}
