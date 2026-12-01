with open('input.txt', 'r', encoding='utf-8') as file:
    id_counts = {}

    # Read ids in and count their occurrences
    for id in file:
        parsed_id = int(id.strip())

        id_counts[parsed_id] = id_counts.get(parsed_id, 0) + 1

    # Sort by the amount of occurrences
    sorted_ids_by_count = sorted(id_counts.items(), key=lambda item: item[1])

    # Get the 3 least frequent ids
    three_least_frequent_ids = sorted_ids_by_count[:3]

    # Multiply them together
    answer = three_least_frequent_ids[0][0] * three_least_frequent_ids[1][0] * three_least_frequent_ids[2][0]
    print(answer)