using System.Text.RegularExpressions;

string input = File.ReadAllText("input.txt");
List<string> buttons = input.Replace("[", "").Replace("]", "").Split(" ").ToList();

// Map button strings to functions
Dictionary<string, Func<int, int>> buttonActions = [];

foreach (string button in buttons)
{
    if (Regex.IsMatch(button, @"^\d$"))
    {
        int value = int.Parse(button);
        buttonActions[button] = input =>
        {
            if (input == 0)
            {
                return value;
            }
            else
            {
                return int.Parse($"{input}{value}");
            }
        };
    }
    else if (Regex.IsMatch(button, @"^\*\d$"))
    {
        int value = int.Parse(button.TrimStart("*"));
        buttonActions[button] = input =>
        {
            return input * value;
        };
    }
    else if (Regex.IsMatch(button, @"^/\d$"))
    {
        double value = double.Parse(button.TrimStart("/"));
        buttonActions[button] = input =>
        {
            return (int)(input / value);
        };
    }
    else if (Regex.IsMatch(button, @"^\d->\d$"))
    {
        string[] values = button.Split("->");
        buttonActions[button] = input =>
        {
            return int.Parse($"{input}".Replace(values[0], values[1]));
        };
    }
    else if (button == "oct")
    {
        buttonActions[button] = input =>
        {
            return int.Parse(Convert.ToString(input, 8));
        };
    }
    else if (button == "bksp")
    {
        buttonActions[button] = input =>
        {
            if (input < 10)
            {
                return 0;
            }

            return int.Parse(new string($"{input}".SkipLast(1).ToArray()));
        };
    }
}

// Given an input, press each button to get the distinct possibilities
// Filter out options that result in more than 4 digits
List<int> GetPossibilities(int input)
{
    List<int> possibilities = [];

    foreach (string button in buttons)
    {
        int result = buttonActions[button](input);

        if (result < 10000)
        {
            possibilities.Add(result);
        }
    }

    return possibilities.Distinct().ToList();
}

List<int> possibleNumbers = [0];
List<int> previousResults = [0];

// Keep pressing buttons as long as we're producing results we haven't seen
while(true)
{
    List<int> results = [];
    foreach (int previousResult in previousResults)
    {
        results.AddRange(GetPossibilities(previousResult));
    }
    previousResults = results.Distinct().Where(x => !possibleNumbers.Contains(x)).ToList();

    if (previousResults.Count == 0)
    {
        break;
    }

    possibleNumbers.AddRange(results);
}

possibleNumbers = possibleNumbers.Distinct().ToList();

Console.WriteLine($"Answer: {possibleNumbers.Sum()}");