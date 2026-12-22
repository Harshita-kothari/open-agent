import { body, param, query } from 'express-validator';
import { tools } from '../agent/toolRegistry.js';

const toolNames = new Set(tools.map((tool) => tool.name));

function validDisabledTools(value: unknown): boolean {
  return Array.isArray(value)
    && value.length <= toolNames.size
    && new Set(value).size === value.length
    && value.every((name: unknown) => typeof name === 'string' && toolNames.has(name));
}

const disabledToolsValidator = () => body('disabledTools').isArray().bail()
  .custom(validDisabledTools).withMessage('Disabled tools must contain unique registered tool names');

/** Validates a conversation route identifier. */
export const conversationIdValidators = [
  param('conversationId').isMongoId().withMessage('Invalid conversation id'),
];

/** Validates a new conversation message. */
export const sendMessageValidators = [
  body('content').isString().bail().trim().notEmpty().withMessage('Message cannot be empty'),
  body('conversationId').optional().isMongoId().withMessage('Invalid conversation id'),
  body('disabledTools').optional().custom(validDisabledTools)
    .withMessage('Disabled tools must contain unique registered tool names'),
];

/** Validates the conversation id and its replacement title. */
export const renameConversationValidators = [
  param('conversationId').isMongoId().withMessage('Invalid conversation id'),
  body('title').isString().bail().trim().isLength({ min: 1, max: 80 }).withMessage('Title must be 1–80 characters'),
];

/** Validates the conversation id and its replacement disabled-tool list. */
export const conversationToolsValidators = [
  param('conversationId').isMongoId().withMessage('Invalid conversation id'),
  disabledToolsValidator(),
];

/** Validates the conversation id and boolean archive flag. */
export const archiveConversationValidators = [
  param('conversationId').isMongoId().withMessage('Invalid conversation id'),
  body('archived')
    .custom((value) => typeof value === 'boolean')
    .withMessage('archived must be a boolean'),
];

/** Validates the optional archived filter for conversation listing. */
export const listConversationsValidators = [
  query('archived').optional().isBoolean().withMessage('archived must be a boolean'),
];