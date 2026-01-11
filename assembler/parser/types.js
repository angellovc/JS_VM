const { asType } = require('./utils');

const register = asType('REGISTER');
const hexLiteral = asType('HEX_LITERAL');
const address = asType('ADDRESS');
const variable = asType('VARIABLE');

const opAdd = asType('OP_ADD');
const opMin = asType('OP_MIN');
const opMul = asType('OP_MUL');

const binaryOperation = asType('BINARY_OPERATION');
const bracketedExpression = asType('BRACKETED_EXPRESSION');
const squareBracketExpression = asType('SQUARE_BRACKET_EXPRESSION');

const instruction = asType('INSTRUCTION');

module.exports = {
  register,
  hexLiteral,
  variable,
  address,
  opAdd,
  opMin,
  opMul,
  binaryOperation,
  bracketedExpression,
  squareBracketExpression,
  instruction,
};
