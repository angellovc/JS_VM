const readline = require('readline');

const { CPU } = require("./cpu");
const instructions = require("./instructions");
const { createMemory } = require("./memory");
const { createScreenDevice } = require('../screen-device');
const { MemoryMapper } = require('../memory-mapper');

// MAX Memory 128KB
const ram = createMemory(256 * 256);

const IP = 0;
const ACC = 1;
const R1 = 2;
const R2 = 3;
const R3 = 4;
const R4 = 5;
const R5 = 6;
const R6 = 7;
const R7 = 8;
const R8 = 9;
const SP = 10;
const FP = 11;

const memoryMapper = MemoryMapper();

// Maps RAM to 0x0000 - 0xffff
memoryMapper.map(ram, 0, 0xffff);

// Maps VRAM to 0x3000 - 0x30ff
const screenDevice = createScreenDevice();
memoryMapper.map(screenDevice, 0x3000, 0x30ff, true);

const cpu = CPU(memoryMapper);

let i = 0;
const writableBytes = new Uint8Array(ram.buffer);

const writeCharToScreen = (char, command, position) => {
  writableBytes[i++] = instructions.MOV_LIT_REG;
  writableBytes[i++] = command;
  writableBytes[i++] = char.charCodeAt(0);
  writableBytes[i++] = R1;
  
  writableBytes[i++] = instructions.MOV_REG_MEM;
  writableBytes[i++] = R1;
  writableBytes[i++] = 0x30;
  writableBytes[i++] = position;
}

// "Hello World!".split('').forEach((char, index) => {
//   writeCharToScreen(char, index);
// });

writeCharToScreen(' ', 0xff, 0);


for (let index = 0; index <= 0xff; index++) {
  const command = index % 2 === 0 ? 0x01 : 0x02;
  writeCharToScreen('*', command, index);
}

writableBytes[i++] = instructions.HALT;


cpu.run();


// cpu.debug();
// cpu.debug();
// cpu.viewMemoryAt(cpu.getRegister('ip'));
// cpu.viewMemoryAt(0xffff - 1 - 42, 44);

// const rl = readline.createInterface({
//   input: process.stdin,
//   output: process.stdout,
// });

// rl.on('line', () => {
//   cpu.step();
//   cpu.debug();
//   cpu.viewMemoryAt(cpu.getRegister('ip'));
//   cpu.viewMemoryAt(0xffff - 1 - 42, 44);
// });