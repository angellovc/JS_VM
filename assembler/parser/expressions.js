const A = require('arcsecond');
const T = require('./types');

const {
  peek,
  hexLiteral,
  operator,
  variable,
} = require('./common');


const disambiguateOrderOfOperations = expression => {
    if (expression.type !== 'SQUARE_BRACKET_EXPRESSION' && expression.type !== 'BRACKETED_EXPRESSION') {
        return expression;
    }

    if (expression.value.length === 1) {
        return expression.value[0];
    }

    const priorities = {
        OP_MUL: 2,
        OP_ADD: 1,
        OP_SUB: 0,
    };

    let candidateExpression = {
        priority: -Infinity,
    };

    for (let i = 1; i < expression.value.length; i += 2) {
        const level = priorities[expression.value[i].type];
        if (level > candidateExpression.priority) {
            condidateExpression = {
                priority: level,
                a: i-1,
                b: i+1,
                op: expression.value[i]
            }
        }
    }

    const newExpression = T.bracketedExpression([
        ...expression.value.slice(0, candidateExpression.a),
        T.binaryOperation({
            a: disambiguateOrderOfOperations(expression.value[candidateExpression.a]),
            b: disambiguateOrderOfOperations(expression.value[candidateExpression.b]),
            op: candidateExpression.op,
        }),
        ...expression.value.slice(candidateExpression.b + 1),
    ]);

    return disambiguateOrderOfOperations(newExpression);
};

const last = array => array[array.length - 1];

const typifyBracketedExpression = expression => {
    return T.bracketedExpression(expression.map(element => {
        if (Array.isArray(element)) {
            return typifyBracketedExpression(element);
        }
        return element;
    }));
}

const bracketedExpression = A.coroutine(run => {
    const states = {
        OPEN_BRACKET: 0,
        OPERATOR_OR_CLOSING_BRACKET: 1,
        ELEMENT_OR_OPENING_BRACKET: 2,
        CLOSE_BRACKET: 3,
    }

    let state = states.ELEMENT_OR_OPENING_BRACKET;
    const expression = [];
    const stack = [expression];
    run(A.char('('));

    while (true) {
        const nextChar = run(peek);

        if (state === states.OPEN_BRACKET) {
            run(A.char('('));
            expression.push([]);
            stack.push(last(expression));
            run(A.optionalWhitespace);
            state = states.ELEMENT_OR_OPENING_BRACKET;
        } else if (state === CLOSE_BRACKET) {
            run(A.char(')'));
            stack.pop();
            if (stack.length === 0) {
                break;
            }

            run(A.optionalWhitespace);
            state = states.OPERATOR_OR_CLOSING_BRACKET;
        } else if (state === states.ELEMENT_OR_OPENING_BRACKET) {
            if (nextChar === ')') {
                run(A.fail('Unexpected end of expression'));
            }
            if (nextChar === '(') {
                state = states.OPEN_BRACKET;
            } else {
                last(stack).push(run(A.choice([
                    hexLiteral,
                    variable,
                ])));
                run(A.optionalWhitespace);
                state = states.OPERATOR_OR_CLOSING_BRACKET;
            }
        } else if (state === states.OPERATOR_OR_CLOSING_BRACKET) {
            if (nextChar === ')') {
                state = states.CLOSE_BRACKET;
                continue;
            }
            last(stack).push(run(operator));
            run(A.optionalWhitespace);
            state = states.ELEMENT_OR_OPENING_BRACKET;
        } else {
            throw new Error('Unknown state');
        }
    }

    return typifyBracketedExpression(expression);
});

const squareBracketExpression = A.coroutine(run => {
    run(A.char('['));
    run(A.optionalWhitespace);

    const states = {
        EXPECT_ELEMENT: 0,
        EXPECT_OPERATOR: 1,
    }
    const expression = [];
    let state = states.EXPECT_ELEMENT;
    
    
    while (true) {
        if (state === states.EXPECT_ELEMENT) {
            const result = run(A.choice([
                bracketedExpression,
                hexLiteral,
                variable
            ]));
            expression.push(result);
            state = states.EXPECT_OPERATOR;
            run(A.optionalWhitespace);
        } else if (state === states.EXPECT_OPERATOR) {
            const nextChar = run(peek);
            if (nextChar === ']') {
                run(A.char(']'));
                run(A.optionalWhitespace);
                break;
            }
            const result = run(operator);
            expression.push(result);
            state = states.EXPECT_ELEMENT;
            run(A.optionalWhitespace);
        }
    }

    return T.squareBracketExpression(expression);
}).map(disambiguateOrderOfOperations);

module.exports = {
    bracketedExpression,
    squareBracketExpression,
};
