// Move instructions
const MOV_LIT_REG         = 0x10;
const MOV_REG_REG         = 0x11;
const MOV_REG_MEM         = 0x12;
const MOV_MEM_REG         = 0x13;
const MOV_LIT_MEM         = 0x1B;
const MOV_REG_POINTER_REG = 0x1C;
const MOV_LIT_OFFSET_REG  = 0x1D;

// Arithmetic instructions
const ADD_REG_REG         = 0x14;
const ADD_LIT_REG         = 0x3F;
const SUB_LIT_REG         = 0x16;
const SUB_REG_LIT         = 0x1E
const SUB_REG_REG         = 0x1F
const MUL_LIT_REG         = 0x20;
const MUL_REG_REG         = 0x21;

const INC_REG             = 0x35;
const DEC_REG             = 0x36;

// Binary operations
const LEFT_SHIFT_REG_LIT  = 0x26;
const LEFT_SHIFT_REG_REG  = 0x27;
const RIGHT_SHIFT_REG_LIT = 0x2A;
const RIGHT_SHIFT_REG_REG = 0x2B;
const AND_REG_LIT         = 0x2E;
const AND_REG_REG         = 0x2F;
const OR_REG_LIT          = 0x30;
const OR_REG_REG          = 0x31;
const XOR_REG_LIT         = 0x32;
const XOR_REG_REG         = 0x33;
const NOT                 = 0x34;


// Branching instructions
const JMP_NOT_EQ          = 0x15;
const JNE_REG             = 0x40;
const JEQ_REG             = 0x3E;
const JEQ_LIT             = 0x41;
const JLT_REG             = 0x42;
const JLT_LIT             = 0x43;
const JGT_REG             = 0x44;
const JGT_LIT             = 0x45;
const JLE_REG             = 0x46;
const JLE_LIT             = 0x47;
const JGE_REG             = 0x48;
const JGE_LIT             = 0x49;

// Stack instructions
const PUSH_LIT            = 0x17;
const PUSH_REG            = 0x18;
const POP                 = 0x1A;

const CALL_LIT            = 0x5E;
const CALL_REG            = 0x5F;

const RET                 = 0x60;
const HALT                = 0xFF;

module.exports = {
  MOV_LIT_REG,
  MOV_REG_REG,
  MOV_REG_MEM,
  MOV_MEM_REG,
  MOV_LIT_MEM,
  MOV_REG_POINTER_REG,
  MOV_LIT_OFFSET_REG,
  ADD_REG_REG,
  ADD_LIT_REG,
  SUB_LIT_REG,
  SUB_REG_REG,
  SUB_REG_LIT,
  LEFT_SHIFT_REG_LIT,
  LEFT_SHIFT_REG_REG,
  RIGHT_SHIFT_REG_LIT,
  RIGHT_SHIFT_REG_REG,
  AND_REG_LIT,
  AND_REG_REG,
  OR_REG_LIT,
  OR_REG_REG,
  XOR_REG_LIT,
  XOR_REG_REG,
  NOT,
  JMP_NOT_EQ,
  JNE_REG,
  JEQ_REG,
  JEQ_LIT,
  JLT_REG,
  JLT_LIT,
  JGT_REG,
  JGT_LIT,
  JLE_REG,
  JLE_LIT,
  JGE_REG,
  JGE_LIT,
  MUL_LIT_REG,
  MUL_REG_REG,
  INC_REG,
  DEC_REG,
  JMP_NOT_EQ,
  PUSH_LIT,
  PUSH_REG,
  POP,
  CALL_LIT,
  CALL_REG,
  RET,
  HALT,
};
