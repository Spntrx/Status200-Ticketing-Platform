import { ROLES } from '../../utils/roles.js';

export const accounts = [
  ...Array.from({ length: 2 }, (_, i) => ({
    name: `Demo Admin ${i + 1}`,
    email: `admin${i + 1}@seed.example.com`,
    role: ROLES.ADMIN
  })),

  ...Array.from({ length: 3 }, (_, i) => ({
    name: `Demo Agent ${i + 1}`,
    email: `agent${i + 1}@seed.example.com`,
    role: ROLES.AGENT
  })),

  ...Array.from({ length: 10 }, (_, i) => ({
    name: `Demo User ${i + 1}`,
    email: `user${i + 1}@seed.example.com`,
    role: ROLES.USER
  }))
];

const topics = [
  [
    'Unable to login',
    'Valid credentials are rejected.'
  ],
  [
    'Password reset',
    'The reset link has expired.'
  ],
  [
    'Server connection error',
    'Requests intermittently time out.'
  ],
  [
    'Missing email notification',
    'Ticket updates do not arrive by email.'
  ],
  [
    'File upload failure',
    'PDF uploads fail.'
  ],
  [
    'Incorrect billing information',
    'Billing details need correction.'
  ],
  [
    'Report download error',
    'The report cannot be downloaded.'
  ],
  [
    'Account verification',
    'The verification link is invalid.'
  ],
  [
    'Slow API response',
    'Ticket requests take too long.'
  ],
  [
    'CSV export request',
    'Please support CSV exports.'
  ]
];

export const tickets = Array.from(
  { length: 30 },
  (_, i) => {
    const [title, description] =
      topics[i % topics.length];

    const batch = Math.floor(i / 10);

    return {
      title: `[DEMO ${String(i + 1).padStart(2, '0')}] ${title}`,

      description,

      ownerEmail: `user${i % 10 + 1}@seed.example.com`,

      priority: [
        'low',
        'medium',
        'high'
      ][(i + batch) % 3],

      status: [
        'open',
        'in progress',
        'closed'
      ][batch],

      comments: [
        {
          email: `user${i % 10 + 1}@seed.example.com`,
          message:
            'I have reproduced this issue and can provide more details.'
        },
        {
          email: i % 5 === 0
            ? `admin${i % 2 + 1}@seed.example.com`
            : `agent${i % 3 + 1}@seed.example.com`,

          message: [
            'Thanks for reporting this. We will review it.',
            'We are investigating the issue.',
            'The issue has been resolved.'
          ][batch]
        }
      ]
    };
  }
);