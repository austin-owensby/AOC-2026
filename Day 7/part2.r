instructions <- readLines("input.txt")

locations <- data.frame(
  Key = character(),
  X = integer(),
  Y = integer()
)

# Populate all known points
for (instruction in instructions) {
  pattern <- "(\\w+) is at (\\d+),(\\d+)"
  parsed_data <- strcapture(pattern, instruction, data.frame(
    Key = character(),
    X = integer(),
    Y = integer()
  ))
  if (!is.na(parsed_data$Key)) {
    assign(
      "locations",
      rbind(locations, parsed_data),
      envir = .GlobalEnv
    )
    instructions <- instructions[!(instructions == instruction)]
  }
}

get_location <- function(location) {
  # Check if we already know this value
  value <- get_value(location)

  if (nrow(value) == 1) {
    return(value)
  }

  # Loop over our instructions to find the instruction
  #  that tells us where this location is
  for (instruction in instructions) {
    # X is +X,-X from X
    pattern <- "(\\w+) is ([+-]\\d+),([+-]\\d+) from (\\w+)"
    parsed_data <- strcapture(pattern, instruction, data.frame(
      Key = character(),
      X = integer(),
      Y = integer(),
      Reference = character()
    ))

    if (!is.na(parsed_data$Key)) {
      arguments <- c(
        parsed_data$Key
      )
      if (location %in% arguments) {
        result <- handle_offset(location, parsed_data)
        if (!is.null(result)) {
          return(result)
        }
      }
    }

    pattern <- "(\\w+) is between (\\w+) and (\\w+)"
    parsed_data <- strcapture(pattern, instruction, data.frame(
      Key = character(),
      Reference1 = character(),
      Reference2 = character()
    ))

    if (!is.na(parsed_data$Key)) {
      arguments <- c(
        parsed_data$Key
      )
      if (location %in% arguments) {
        result <- handle_between(location, parsed_data)
        if (!is.null(result)) {
          return(result)
        }
      }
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

  assign(
    "locations",
    rbind(locations, data.frame(Key = location, X = new_x, Y = new_y)),
    envir = .GlobalEnv
  )

  get_value(location)
}

handle_between <- function(location, parsed_data) {
  reference_1_coordinates <- get_location(parsed_data$Reference1)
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

  assign(
    "locations",
    rbind(locations, data.frame(Key = location, X = mid_x, Y = mid_y)),
    envir = .GlobalEnv
  )

  get_value(location)
}

get_value <- function(key) {
  # Helper function that gets the value from our dictionary given a key
  # If not found, returns null (numeric(0))
  head(subset(locations, Key == key), 1)
}

answer <- get_location("SHOVEL")
print(paste0(answer$X, ",", answer$Y))
