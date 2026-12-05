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
List<int> GetPossibilities(int input)
{
    List<int> possibilities = [];

    foreach (string button in buttons)
    {
        int result = buttonActions[button](input);
        
        possibilities.Add(result);
    }

    return possibilities.Distinct().ToList();
}

List<int> possibleNumbers = [0];
List<int> previousResults = [0];

// Press the buttons 3 times
for(int i = 0; i < 3; i++)
{
    List<int> results = [];
    foreach (int previousResult in previousResults)
    {
        results.AddRange(GetPossibilities(previousResult));
    }
    previousResults = results.Distinct().ToList();
    possibleNumbers.AddRange(results);
}

possibleNumbers = possibleNumbers.Distinct().ToList();

Console.WriteLine($"Answer: {possibleNumbers.Sum()}");