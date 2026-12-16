use std::fs;
use regex::Regex;

fn main() {
    let re = Regex::new(r"acc = (?<Argument1>acc|-?\d+) (?<Operator>[+-]) (?<Argument2>acc|-?\d+)(?: if acc (?<ConditionalOperator><|>) (?<ConditionalArgument>-?\d+))?").unwrap();

    let contents = fs::read_to_string("../input.txt")
        .expect("Could not read input.");

    let mut acc: i64 = 2026;

    for instruction in contents.split("\r\n") {
        let Some(captures) = re.captures(instruction) else { panic!("Failed to match instruction '{instruction}'.") };

        let argument1 = &captures["Argument1"];
        let operator = &captures["Operator"];
        let argument2 = &captures["Argument2"];
        let conditional_operator = &captures.name("ConditionalOperator");
        let conditional_argument = &captures.name("ConditionalArgument");

        // Check if the condition is met before running the instruction
        if conditional_operator.is_some() {
            let parsed_conditional_operator = conditional_operator
                .expect("Could not parse conditional operator.")
                .as_str();

            let parsed_conditional_argument = conditional_argument
                .expect("Could not parse conditional argument.")
                .as_str()
                .parse::<i64>()
                .expect("Could not parse conditional argument '{conditional_argument.unwrap().as_str()}' to an integer.");

            if parsed_conditional_operator == "<" {
                if acc >= parsed_conditional_argument {
                    continue;
                }
            }
            else {
                if acc <= parsed_conditional_argument {
                    continue;
                }
            }
        }

        // Run the instruction
        if operator == "+" {
            acc += argument2.parse::<i64>().expect("Could not parse argument '{argument2}' to integer.");
        }
        else {
            acc = argument1.parse::<i64>().expect("Could not parse argument '{argument1}' to integer.") - acc;
        }
    }

    println!("{}", acc.to_string());
}
