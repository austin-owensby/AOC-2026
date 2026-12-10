instructions <- readLines("input.txt")

locations <- data.frame(
  Key = character(),
  X = integer(),
  Y = integer()
)

get_location <- function(location) {
  # Check if we already know this value
  value <- get_value(location)

  if (nrow(value) == 1) {
    return(value)
  }

  # Loop over our instructions to find the instruction
  #  that tells us where this location is
  pattern <- paste0("^", location, " is ")
  for (instruction in instructions) {
    if (grepl(pattern, instruction)) {
      # Perform the type of instruction

      # X is at ####,####
      if (grepl("\\w+ is at \\d+,\\d+", instruction)) {
        coordinate_string <- strsplit(instruction, " is at ")[[1]][2]
        raw_coordinates <- strsplit(coordinate_string, ",")[[1]]
        x <- as.integer(raw_coordinates[1])
        y <- as.integer(raw_coordinates[2])
        assign(
          "locations",
          rbind(locations, data.frame(Key = location, X = x, Y = y)),
          envir = .GlobalEnv
        )
        return(get_value(location))
      }

      # X is +X,-X from X
      if (grepl("\\w+ is [+-]\\d+,[+-]\\d+ from \\w+", instruction)) {
        parts <- strsplit(instruction, " from ")[[1]]
        reference <- parts[2]
        transformation <- strsplit(strsplit(parts[1], " is ")[[1]][2], ",")[[1]]
        x <- as.integer(transformation[1])
        y <- as.integer(transformation[2])
        reference_coordinates <- get_location(reference)
        new_x <- reference_coordinates$X + x
        new_y <- reference_coordinates$Y + y
        assign(
          "locations",
          rbind(locations, data.frame(Key = location, X = new_x, Y = new_y)),
          envir = .GlobalEnv
        )
        return(get_value(location))
      }

      # X is between X and X
      between_text <- strsplit(instruction, " is between ", )[[1]][2]
      reference_parts <- strsplit(between_text, " and ")[[1]]
      reference_1_coordinates <- get_location(reference_parts[1])
      reference_2_coordinates <- get_location(reference_parts[2])
      x_diff <- reference_2_coordinates$X - reference_1_coordinates$X
      mid_x <- (x_diff) / 2 + reference_1_coordinates$X
      y_diff <- reference_2_coordinates$Y - reference_1_coordinates$Y
      mid_y <- (y_diff) / 2 + reference_1_coordinates$Y
      assign(
        "locations",
        rbind(locations, data.frame(Key = location, X = mid_x, Y = mid_y)),
        envir = .GlobalEnv
      )
      return(get_value(location))
    }
  }
}

get_value <- function(key) {
  # Helper function that gets the value from our dictionary given a key
  # If not found, returns null (numeric(0))
  head(subset(locations, Key == key), 1)
}

answer <- get_location("SHOVEL")
print(paste0(answer$X, ",", answer$Y))
