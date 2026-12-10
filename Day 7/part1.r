instructions <- readLines("input.txt")

Locations = data.frame(
    Key = c("Test"),
    X = c(0L),
    Y = c(0L)
)

get_location <- function(location) {
    # Check if we already know this value
    value <- get_value(location)

    if (nrow(value) == 1) {
        return (value)
    }

    # Loop over our instructions to find the instruction that tells us where this location is
    pattern <- paste0("^", location)
    for (instruction in instructions) {
        if (grepl(pattern, instruction)) {
            # Perform the type of instruction

            # X is at ####,####
            if (grepl("\\w+ is at \\d+,\\d+", instruction)) {
                raw_coordinates <- strsplit(strsplit(instruction, " is at ")[[1]][2], ",")[[1]]
                Locations <<- rbind(Locations, list(location, as.integer(raw_coordinates[1]), as.integer(raw_coordinates[2])))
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
                Locations <<- rbind(Locations, list(location, reference_coordinates$X + x, reference_coordinates$Y + y))
                return(get_value(location))
            }

            # X is between X and X
            reference_parts <- strsplit(strsplit(instruction," is between ", )[[1]][2], " and ")[[1]]
            reference_1_coordinates <- get_location(reference_parts[1])
            reference_2_coordinates <- get_location(reference_parts[2])
            mid_x <- (reference_2_coordinates$X - reference_1_coordinates$X) / 2 + reference_1_coordinates$X
            mid_y <- (reference_2_coordinates$Y - reference_1_coordinates$Y) / 2 + reference_1_coordinates$Y
            Locations <<- rbind(Locations, list(location, mid_x, mid_y))
            return(get_value(location))
        }
    }
}

get_value <- function(key) {
    # Helper function that gets the value from our dictionary given a key
    # If not found, returns null (numeric(0))
    return (head(subset(Locations, Key==key), 1))
}

answer <- get_location("SHOVEL")
paste0(answer$X, ",", answer$Y)