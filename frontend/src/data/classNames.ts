/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// =========================================================================
// CENTRAL SOURCE OF TRUTH FOR ISL MODEL OUTPUT CLASS LABELS
// =========================================================================
// The output class index of the neural network must map 1:1 with this exact array.
// Training dataset labels, export pipelines, and inference MUST maintain this order.

export const CLASS_NAMES = [
  // Numbers (0-9 index -> 1 to 10)
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',

  // Alphabets (10-35 index -> A to Z)
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
  'R',
  'S',
  'T',
  'U',
  'V',
  'W',
  'X',
  'Y',
  'Z',

  // Emergency Signs (36-41 index)
  'HELP',
  'MEDICAL EMERGENCY',
  'DANGER',
  'POLICE',
  'AMBULANCE',
  'FIRE',

  // Common Essential Vocabulary & Healthcare (42-52 index)
  'Doctor',
  'Pain',
  'Medicine',
  'Water',
  'Hospital',
  'Stop',
  'Hello',
  'Thank You',
  'Yes',
  'No',
  'Good Morning'
] as const;

export type ISLClassLabel = typeof CLASS_NAMES[number];

export const EMERGENCY_CLASSES: readonly string[] = [
  'HELP',
  'MEDICAL EMERGENCY',
  'DANGER',
  'POLICE',
  'AMBULANCE',
  'FIRE'
];
