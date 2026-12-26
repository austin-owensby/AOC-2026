raw_instructions <- readLines("input.txt")

locations <- new.env(parent = emptyenv())
instructions <- data.frame(
  Type = character(),
  Key = character(),
  X = integer(),
  Y = integer(),
  Reference = character(),
  Reference2 = character()
)

# Parse instructions
for (instruction in raw_instructions) {
  pattern <- "(\\w+) is at (\\d+),(\\d+)"
  parsed_data <- strcapture(pattern, instruction, data.frame(
    Key = character(),
    X = integer(),
    Y = integer()
  ))
  if (!is.na(parsed_data$Key)) {
    # Store known locations
    assign(
      parsed_data$Key,
      list(X = parsed_data$X, Y = parsed_data$Y),
      envir = locations
    )
    next
  }

  # X is +X,-X from X
  pattern <- "(\\w+) is ([+-]\\d+),([+-]\\d+) from (\\w+)"
  parsed_data <- strcapture(pattern, instruction, data.frame(
    Key = character(),
    X = integer(),
    Y = integer(),
    Reference = character()
  ))
  if (!is.na(parsed_data$Key)) {
    assign(
      "instructions",
      rbind(instructions, data.frame(
        Type = "offset",
        Key = parsed_data$Key,
        X = parsed_data$X,
        Y = parsed_data$Y,
        Reference = parsed_data$Reference,
        Reference2 = ""
      )),
      envir = .GlobalEnv
    )
  }

  # X is between X and X
  pattern <- "(\\w+) is between (\\w+) and (\\w+)"
  parsed_data <- strcapture(pattern, instruction, data.frame(
    Key = character(),
    Reference1 = character(),
    Reference2 = character()
  ))

  if (!is.na(parsed_data$Key)) {
    assign(
      "instructions",
      rbind(instructions, data.frame(
        Type = "between",
        Key = parsed_data$Key,
        X = 0,
        Y = 0,
        Reference = parsed_data$Reference1,
        Reference2 = parsed_data$Reference2
      )),
      envir = .GlobalEnv
    )
  }
}

get_location <- function(location) {
  # Check if we already know this value
  value <- get_value(location)

  if (!is.null(value)) {
    return(value)
  }

  found_instruction <- instructions[
    instructions$Type == "offset"
    & instructions$Key == location, , drop = FALSE
  ]

  if (nrow(found_instruction) > 0) {
    result <- handle_offset(location, found_instruction)
    if (!is.null(result)) {
      return(result)
    }
  }

  found_instruction <- instructions[
    instructions$Type == "between"
    & instructions$Key == location, , drop = FALSE
  ]

  if (nrow(found_instruction) > 0) {
    result <- handle_between(location, found_instruction)
    if (!is.null(result)) {
      return(result)
    }
  }

  print(paste("Could not get a value for", location))
}

handle_offset <- function(location, parsed_data) {
  reference_coordinates <- get_location(parsed_data$Reference)

  if (is.null(reference_coordinates)) {
    # Couldn't find a value for this coordinate
    #  there might be another instruction that gives us results
    return(NULL)
  }

  new_x <- reference_coordinates$X + parsed_data$X
  new_y <- reference_coordinates$Y + parsed_data$Y

  assign(location, list(X = new_x, Y = new_y), envir = locations)

  get_value(location)
}

handle_between <- function(location, parsed_data) {
  reference_1_coordinates <- get_location(parsed_data$Reference)
  if (is.null(reference_1_coordinates)) {
    # Couldn't find a value for this coordinate
    #  there might be another instruction that gives us results
    return(NULL)
  }

  reference_2_coordinates <- get_location(parsed_data$Reference2)
  if (is.null(reference_2_coordinates)) {
    # Couldn't find a value for this coordinate
    #  there might be another instruction that gives us results
    return(NULL)
  }

  x_diff <- reference_2_coordinates$X - reference_1_coordinates$X
  mid_x <- (x_diff) / 2 + reference_1_coordinates$X
  y_diff <- reference_2_coordinates$Y - reference_1_coordinates$Y
  mid_y <- (y_diff) / 2 + reference_1_coordinates$Y

  assign(location, list(X = mid_x, Y = mid_y), envir = locations)

  get_value(location)
}

get_value <- function(key) {
  # Helper function that gets the value from our dictionary given a key
  # If not found, returns null
  if (!exists(key, envir = locations, inherits = FALSE)) {
    return(NULL)
  }
  get(key, envir = locations, inherits = FALSE)
}

answer <- get_location("SHOVEL")
print(paste0(answer$X, ",", answer$Y))
