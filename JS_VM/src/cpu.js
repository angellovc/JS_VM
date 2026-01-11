const { 
    MOV_LIT_REG,
    MOV_REG_MEM,
    MOV_MEM_REG,
    ADD_REG_REG,
    JMP_NOT_EQ,
    MOV_REG_REG,
    PUSH_LIT,
    PUSH_REG,
    POP,
    CALL_LIT,
    CALL_REG,
    RET,
    HALT,
    MOV_LIT_MEM,
    MOV_REG_POINTER_REG,
    MOV_LIT_OFFSET_REG,
    ADD_LIT_REG,
    SUB_LIT_REG,
    SUB_REG_LIT,
    MUL_LIT_REG,
    MUL_REG_REG,
    INC_REG,
    DEC_REG,
    LEFT_SHIFT_REG_LIT,
    SUB_REG_REG,
    LEFT_SHIFT_REG_REG,
    RIGHT_SHIFT_REG_LIT,
    RIGHT_SHIFT_REG_REG,
    AND_REG_LIT,
    AND_REG_REG,
    OR_REG_REG,
    OR_REG_LIT,
    XOR_REG_LIT,
    XOR_REG_REG,
    NOT,
    JNE_REG,
    JEQ_REG,
    JEQ_LIT,
    JLT_LIT,
    JLT_REG,
    JGT_LIT,
    JGT_REG,
    JLE_LIT,
    JLE_REG,
    JGE_LIT,
    JGE_REG,
} = require("./instructions");
const { createMemory } = require("./memory");



const CPU = (ram) => {
    const memory = ram;

    const registerNames = [
        'ip', 'acc',
        'r1', 'r2', 'r3', 'r4',
        'r5', 'r6', 'r7', 'r8',
        'sp', 'fp'
      ];

    const registers = createMemory(registerNames.length * 2);

    const getRegister = (registerName) => {
        if (!(registerName in registerMap)) {
            throw Error(`Register ${registerName} does not exist in CPU`);
        }
        const register = registerMap[registerName] 
        return registers.getUint16(register);
    }

    const setRegister = (registerName, value) => {
        if (!(registerName in registerMap)) {
            throw Error(`Register ${registerName} does not exist in CPU`);
        }
        const register = registerMap[registerName];
        registers.setUint16(register, value);
    }

    const registerMap = registerNames.reduce((map, name, i) => {
        map[name] = i * 2;
        return map;
      }, {});

    // Setting stack
    setRegister('sp', 0xffff - 1);
    setRegister('fp', 0xffff - 1);
    
    stackFrameSize = 0;



    const fetchRegisterAddress = () => {
        return (fetch8() % registerNames.length) * 2
    }

    const fetch8 = () => {
        const instructionAddress = getRegister('ip');
        const instruction = memory.getUint8(instructionAddress);
        const nextInstructionAddress = instructionAddress+1
        setRegister('ip', nextInstructionAddress);
        return instruction;
    }

    const fetch16 = () => {
        const instructionAddress = getRegister('ip');
        const instruction = memory.getUint16(instructionAddress);
        const nextInstructionAddress = instructionAddress+2
        setRegister('ip', nextInstructionAddress);
        return instruction;
    }

    const debug = () => {
        registerNames.forEach(name => {
          console.log(`${name}: 0x${getRegister(name).toString(16).padStart(4, '0')}`);
        });
        console.log();
    }

    const viewMemoryAt = (address, n = 8) => {
        // 0x0f01: 0x04 0x05 0xA3 0xFE 0x13 0x0D 0x44 0x0F
        const nextNBytes = Array.from({length: n}, (_, i) =>
          memory.getUint8(address + i)
        ).map(v => `0x${v.toString(16).padStart(2, '0')}`);
    
        console.log(`0x${address.toString(16).padStart(4, '0')}: ${nextNBytes.join(' ')}`);
      }


    const push = (value) => {
        const spAddress = getRegister('sp');
        memory.setUint16(spAddress, value);
        setRegister('sp', spAddress - 2);
        stackFrameSize += 2; // 2 bytes for the value
    }


    const pushState = () => {
        push(getRegister('r1'));
        push(getRegister('r2'));
        push(getRegister('r3'));
        push(getRegister('r4'));
        push(getRegister('r5'));
        push(getRegister('r6'));
        push(getRegister('r7'));
        push(getRegister('r8'));
        push(getRegister('ip'));
        push(stackFrameSize + 2);

        setRegister('fp', getRegister('sp'));
        stackFrameSize = 0;
    }

    const pop = () => {
        const nextSpAddress = getRegister('sp') + 2;
        setRegister('sp', nextSpAddress);
        stackFrameSize -= 2; // 2 bytes for the value
        return memory.getUint16(nextSpAddress);
    }

    const popState = () => {
        const framePointerAddress = getRegister('fp');
        setRegister('sp', framePointerAddress);

        stackFrameSize = pop();

        setRegister('ip', pop());
        setRegister('r8', pop());
        setRegister('r7', pop());
        setRegister('r6', pop());
        setRegister('r5', pop());
        setRegister('r4', pop());
        setRegister('r3', pop());
        setRegister('r2', pop());
        setRegister('r1', pop());

        const nArgs = pop();
        for (let i = 0; i < nArgs; i++) {
            pop();
        }

        setRegister('fp', framePointerAddress + stackFrameSize);
    }

    const execute = (instruction) => {
        switch(instruction) {
            // Move Literal into Register
            case MOV_LIT_REG: {
                const literal = fetch16();
                const register = fetchRegisterAddress();
                registers.setUint16(register, literal);
                break;
            }
            case MOV_REG_REG: {
                const fromRegister = fetchRegisterAddress();
                const toRegisgter = fetchRegisterAddress();
                const value =  registers.getUint16(fromRegister);
                registers.setUint16(toRegisgter, value);
                break;
            }
            case MOV_REG_MEM: {
                const fromRegister = fetchRegisterAddress();
                const toMemoryAddress = fetch16();
                const value = registers.getUint16(fromRegister);
                memory.setUint16(toMemoryAddress, value);
                break;
            }
            case MOV_MEM_REG: {
                const fromMemoryAddress = fetch16();
                const toRegister = fetchRegisterAddress();
                const value = memory.getUint16(fromMemoryAddress);
                registers.setUint16(toRegister, value);
                break;
            }

            case MOV_LIT_MEM: {
                const literalValue = fetch16();
                const address = fetch16();
                memory.setUint16(address, literalValue);
                break;
            }

            case MOV_REG_POINTER_REG: {
                const r1 = fetchRegisterAddress();
                const r2 = fetchRegisterAddress();
                const pointer = registers.getUint16(r1);
                const value = registers.getUint16(pointer);
                registers.setUint16(r2, value);
            }

            case MOV_LIT_OFFSET_REG: {
                const baseAddress = fetch16();
                const r1 = fetchRegisterAddress();
                const r2 = fetchRegisterAddress();
                const offset = registers.getUint16(r1);

                const value = memory.getUint16(baseAddress + offset);
                registers.setUint16(r2, value);
                break;
            }

            case ADD_LIT_REG: {
                const literalValue = fetch16();
                const register = fetchRegisterAddress();
                const registerValue = registers.getUint16(register);
                registers.setUint16('acc', literalValue + registerValue);
                break;
            }

            case SUB_LIT_REG: {
                const literalValue = fetch16();
                const register = fetchRegisterAddress();
                const registerValue = registers.getUint16(register);
                registers.setUint16('acc', registerValue - literalValue);
                break;
            }

            case SUB_REG_LIT: {
                const register = fetchRegisterAddress();
                const literalValue = fetch16();
                const registerValue = registers.getUint16(register);
                registers.setUint16('acc', literalValue - registerValue);
                break;
            }

            case MUL_LIT_REG: {
                const literalValue = fetch16();
                const register = fetchRegisterAddress();
                const registerValue = registers.getUint16(register);
                registers.setUint16('acc', literalValue * registerValue);
                break;
            }

            case MUL_REG_REG: {
                const r1 = fetchRegisterAddress();
                const r2 = fetchRegisterAddress();
                const r1Value = registers.getUint16(r1);
                const r2Value = registers.getUint16(r2);
                registers.setUint16('acc', r1Value * r2Value);
                break;
            }

            case INC_REG: {
                const register = fetchRegisterAddress();
                const registerValue = registers.getUint16(register);
                registers.setUint16(register, registerValue + 1);
                break;
            }

            case DEC_REG: {
                const register = fetchRegisterAddress();
                const registerValue = registers.getUint16(register);
                registers.setUint16(register, registerValue - 1);
                break;
            }

            case LEFT_SHIFT_REG_LIT: {
                const register = fetchRegisterAddress();
                const literalValue = fetch16();
                const registerValue = registers.getUint16(register);
                registers.setUint16(register, registerValue << literalValue);
                break;
            }

            case LEFT_SHIFT_REG_REG: {
                const r1 = fetchRegisterAddress();
                const r2 = fetchRegisterAddress();
                const r1Value = registers.getUint16(r1);
                const shiftBy = registers.getUint16(r2);
                registers.setUint16(r1, r1Value << shiftBy);
                break;
            }

            case RIGHT_SHIFT_REG_LIT: {
                const register = fetchRegisterAddress();
                const literalValue = fetch16();
                const registerValue = registers.getUint16(register);
                registers.setUint16(register, registerValue >> literalValue);
                break;
            }

            case RIGHT_SHIFT_REG_REG: {
                const r1 = fetchRegisterAddress();
                const r2 = fetchRegisterAddress();
                const r1Value = registers.getUint16(r1);
                const shiftBy = registers.getUint16(r2);
                registers.setUint16(r1, r1Value >> shiftBy);
                break;
            }

            case SUB_REG_REG: {
                const r1 = fetchRegisterAddress();
                const r2 = fetchRegisterAddress();
                const r1Value = registers.getUint16(r1);
                const r2Value = registers.getUint16(r2);
                registers.setUint16('acc', r1Value - r2Value);
                break;
            }


            case AND_REG_LIT: {
                const register = fetchRegisterAddress();
                const literalValue = fetch16();
                const registerValue = registers.getUint16(register);
                registers.setUint16('acc', registerValue & literalValue);
                break;
            }
            
            case AND_REG_REG: {
                const r1 = fetchRegisterAddress();
                const r2 = fetchRegisterAddress();
                const r1Value = registers.getUint16(r1);
                const r2Value = registers.getUint16(r2);
                registers.setUint16('acc', r1Value & r2Value);
                break;
            }

            case OR_REG_LIT: {
                const register = fetchRegisterAddress();
                const literalValue = fetch16();
                const registerValue = registers.getUint16(register);
                registers.setUint16('acc', registerValue | literalValue);
                break;
            }
            
            case OR_REG_REG: {
                const r1 = fetchRegisterAddress();
                const r2 = fetchRegisterAddress();
                const r1Value = registers.getUint16(r1);
                const r2Value = registers.getUint16(r2);
                registers.setUint16('acc', r1Value | r2Value);
                break;
            }

            case XOR_REG_LIT: {
                const register = fetchRegisterAddress();
                const literalValue = fetch16();
                const registerValue = registers.getUint16(register);
                registers.setUint16('acc', registerValue ^ literalValue);
                break;
            }
            
            case XOR_REG_REG: {
                const r1 = fetchRegisterAddress();
                const r2 = fetchRegisterAddress();
                const r1Value = registers.getUint16(r1);
                const r2Value = registers.getUint16(r2);
                registers.setUint16('acc', r1Value ^ r2Value);
                break;
            }

            case NOT: {
                const register = fetchRegisterAddress();
                const registerValue = registers.getUint16(register);
                // JS internally uses 32 bits for integers,
                // so we need to mask the result to 16 bits
                registers.setUint16('acc', (~registerValue) & 0xffff);
                break;
            }

            case ADD_REG_REG: {
                const r1 = fetchRegisterAddress();
                const r2 = fetchRegisterAddress();
                const r1Value = registers.getUint16(r1);
                const r2Value = registers.getUint16(r2);
                setRegister('acc', r1Value + r2Value);
                break;
            }

            case JMP_NOT_EQ: {
                const value = fetch16();
                const goToMemoryAddress = fetch16();
                const accValue = getRegister('acc');
                if (value !== accValue) {
                    setRegister('ip', goToMemoryAddress);
                }
                break;
            }

            case JNE_REG: {
                const register = fetchRegisterAddress();
                const value = registers.getUint16(register);
                const goToMemoryAddress = fetch16();
                const accValue = getRegister('acc');
                if (value !== accValue) {
                    setRegister('ip', goToMemoryAddress);
                }
                break;
            }
            case JEQ_LIT: {
                const value = registers.getUint16(register);
                const goToMemoryAddress = fetch16();
                const accValue = getRegister('acc');
                if (value === accValue) {
                    setRegister('ip', goToMemoryAddress);
                }
                break;
            }

            case JEQ_REG: {
                const register = fetchRegisterAddress();
                const registerValue = registers.getUint16(register);
                const goToMemoryAddress = fetch16();
                const accValue = getRegister('acc');
                if (registerValue === accValue) {
                    setRegister('ip', goToMemoryAddress);
                }
                break;
            }

            case JLT_LIT: {
                const value = fetch16();
                const address = fetch16();
        
                if (value < getRegister('acc')) {
                  setRegister('ip', address);
                }
                break;
            }

            case JLT_REG: {
                const register = fetchRegisterAddress()
                const registerValue = registers.getUint16(register);
                const address = fetch16();
        
                if (value < getRegister('acc')) {
                  setRegister('ip', address);
                }
                break;
            }
            
            case JGT_LIT: {
                const literalValue = fetch16();
                const address = fetch16();

                if (literalValue > getRegister('acc')) {
                    setRegister('ip', address);
                }
                break;
            }

            case JGT_REG: {
                const register = fetchRegisterIndex();
                const registerValue = this.registers.getUint16(register);
                const address = this.fetch16();

                if (registerValue > this.getRegister('acc')) {
                this.setRegister('ip', address);
                }

                break;
            }

            case JLE_LIT: {
                const literalValue = fetch16();
                const address = fetch16();

                if (literalValue <= getRegister('acc')) {
                    setRegister('ip', address);
                }
                break;
            }

            case JLE_REG: {
                const register = fetchRegisterIndex();
                const registerValue = registers.getUint16(register);
                const address = this.fetch16();

                if (registerValue <= getRegister('acc')) {
                    setRegister('ip', address);
                }
                break;
            }   
            
            case JGE_LIT: {
                const literalValue = fetch16();
                const address = fetch16();

                if (literalValue >= getRegister('acc')) {
                    setRegister('ip', address);
                }
                break;
            }

            case JGE_REG: {
                const register = fetchRegisterIndex();
                const registerValue = registers.getUint16(register);
                const address = fetch16();

                if (registerValue >= getRegister('acc')) {
                    setRegister('ip', address);
                }
                break;
            }

            case PUSH_REG: {
                const registerAddress = fetchRegisterAddress();
                const value = registers.getUint16(registerAddress);
                push(value)
                break;
            }

            case PUSH_LIT: {
                const literalValue = fetch16();
                push(literalValue);
                break;
            }

            case POP: {
                const registerAddress = fetchRegisterAddress();
                const value = pop();
                registers.setUint16(registerAddress, value);
                break;
            }

            case CALL_LIT: {
                const literalValue = fetch16();
                pushState();
                setRegister('ip', literalValue);
                break;
            }

            case CALL_REG: {
                const registerAddress = fetchRegisterAddress();
                const value = registers.getUint16(registerAddress);
                pushState();
                setRegister('ip', value);
                break;
            }

            case RET: {
                popState();
                break;
            }

            case HALT: {
                return true
            }
        }
    }

    const step = () => {
        const instruction = fetch8();
        return execute(instruction);
    }

    const run = () => {
        const halt = step();
        if (!halt) {
            setImmediate(run);
        }
    }

    return {
        getRegister,
        setRegister,
        step,
        debug,
        viewMemoryAt,
        run,
    }
}

module.exports = {
    CPU,
}