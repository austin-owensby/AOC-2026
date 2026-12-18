use std::fs;
use regex::Regex;

// TODO This takes a few minutes to run and needs improvements
// I noticed that every increase in the number of ranges is always doubling what we have
// Maybe there's a more efficient way to do the calculations in these cases
// Maybe instead of looping over each range and doing math, we order the range and iterate until our range crosses the condition?

fn main() {
    let re = Regex::new(r"acc = (?<Argument1>acc|-?\d+) (?<Operator>[+-]) (?<Argument2>acc|-?\d+)(?: if acc (?<ConditionalOperator><|>) (?<ConditionalArgument>-?\d+))?").unwrap();

    let contents = fs::read_to_string("../input.txt")
        .expect("Could not read input.");
    
    let mut location_ids_ranges: Vec<(i64, i64)> = Vec::new();
    location_ids_ranges.push((2026, 2026));

    for instruction in contents.lines().rev() {
        let Some(captures) = re.captures(instruction) else { panic!("Failed to match instruction '{instruction}'.") };

        let argument1 = &captures["Argument1"];
        let operator = &captures["Operator"];
        let argument2 = &captures["Argument2"];
        let conditional_operator = &captures.name("ConditionalOperator");
        let conditional_argument = &captures.name("ConditionalArgument");
        let mut parsed_argument_1= 0;
        let mut parsed_argument_2= 0;
        let mut parsed_conditional_operator = "";
        let mut parsed_conditional_argument = 0;

        if operator == "+" {
            parsed_argument_2 = argument2.parse::<i64>().expect("Could not parse argument '{argument2}' to integer.");
        }
        else {
            parsed_argument_1 = argument1.parse::<i64>().expect("Could not parse argument '{argument1}' to integer.");
        }

        if conditional_operator.is_some() {
            parsed_conditional_operator = conditional_operator
                .expect("Could not parse conditional operator.")
                .as_str();

            parsed_conditional_argument = conditional_argument
                .expect("Could not parse conditional argument.")
                .as_str()
                .parse::<i64>()
                .expect("Could not parse conditional argument '{conditional_argument.unwrap().as_str()}' to an integer.");
        }

        let mut new_location_ids_ranges: Vec<(i64, i64)> = Vec::new();

        for location_ids_range in location_ids_ranges {
            let location_id_start = location_ids_range.0;
            let location_id_end = location_ids_range.1;
            let mut new_location_id_start = location_id_start;
            let mut new_location_id_end = location_id_end;

            // Run the instruction
            if operator == "+" {
                new_location_id_start -= parsed_argument_2;
                new_location_id_end -= parsed_argument_2;
            }
            else {
                new_location_id_start = parsed_argument_1 - new_location_id_start;
                new_location_id_end = parsed_argument_1 - new_location_id_end;
            }

            if new_location_id_start > new_location_id_end {
                (new_location_id_start, new_location_id_end) = (new_location_id_end, new_location_id_start);
            }

            // Check if the condition is met before running the instruction
            if conditional_operator.is_some() {
                if parsed_conditional_operator == "<" {
                    // The condition does not split our range
                    if new_location_id_end < parsed_conditional_argument || parsed_conditional_argument <= new_location_id_start {
                        // If our newly calculated id meets the condition, start tracking it
                        if new_location_id_start < parsed_conditional_argument {
                            new_location_ids_ranges.push((new_location_id_start, new_location_id_end));
                        }
                    }
                    // The condition does split our range
                    else {
                        // Because the condition splits our range, we know that part of it must already meet the condition
                        new_location_ids_ranges.push((new_location_id_start, parsed_conditional_argument - 1));
                    }

                    // The condition does not split our range
                    if location_id_end < parsed_conditional_argument || parsed_conditional_argument <= location_id_start {
                        // If our current id does not meet the condition and would skip this instruction, continue to track it
                        if location_id_start >= parsed_conditional_argument {
                            new_location_ids_ranges.push((location_id_start, location_id_end));
                        }
                    }
                    // The condition does split our range
                    else {
                        // If our current id does not meet the condition and would skip this instruction, continue to track it
                        new_location_ids_ranges.push((parsed_conditional_argument, location_id_end));
                    }
                }
                else {
                    // The condition does not split our range
                    if new_location_id_end <= parsed_conditional_argument || parsed_conditional_argument < new_location_id_start {
                        // If our newly calculated id meets the condition, start tracking it
                        if new_location_id_start > parsed_conditional_argument {
                            new_location_ids_ranges.push((new_location_id_start, new_location_id_end));
                        }
                    }
                    // The condition does split our range
                    else {
                        // Because the condition splits our range, we know that part of it must already meet the condition
                        new_location_ids_ranges.push((parsed_conditional_argument + 1, new_location_id_end));
                    }

                    // The condition does not split our range
                    if location_id_end <= parsed_conditional_argument || parsed_conditional_argument < location_id_start {
                        // If our current id does not meet the condition and would skip this instruction, continue to track it
                        if location_id_start <= parsed_conditional_argument {
                            new_location_ids_ranges.push((location_id_start, location_id_end));
                        }
                    }
                    // The condition does split our range
                    else {
                        // If our current id does not meet the condition and would skip this instruction, continue to track it
                        new_location_ids_ranges.push((location_id_start, parsed_conditional_argument));
                    }
                }
            }
            else {
                new_location_ids_ranges.push((new_location_id_start, new_location_id_end));
            }
        }

        // Merge ranges together and set them for the next loop
        location_ids_ranges = Vec::new();
        
        for new_location_id_range in new_location_ids_ranges {
            let mut inserted = false;
            for i in 0..location_ids_ranges.len() {
                let location_id_range = location_ids_ranges[i];

                // Check if our new range overlaps with any existing ranges and update

                if new_location_id_range.0 < location_id_range.0 && location_id_range.0 <= new_location_id_range.1 + 1 {
                    location_ids_ranges[i].0 = new_location_id_range.0;
                    inserted = true;
                }

                if location_id_range.1 < new_location_id_range.1 && new_location_id_range.0 <= location_id_range.1 + 1 {
                    location_ids_ranges[i].1 = new_location_id_range.1;
                    inserted = true;
                }
            }

            if !inserted {
                location_ids_ranges.push((new_location_id_range.0, new_location_id_range.1));
            }
        }
    }

    let mut answer = 0;

    for location_ids_range in location_ids_ranges {
        answer += 1 + location_ids_range.1 - location_ids_range.0;
    }

    println!("{}", answer.to_string());
}
