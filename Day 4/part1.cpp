#include <iostream>
#include <fstream>

int main() {
    int answer = 0;

    std::ifstream file("input.txt");
    std::string barcode; 
    while (std::getline(file, barcode))
    {
        bool solutionFound = false;
        for (int instructionLength = 1; instructionLength < barcode.length(); instructionLength++) {
            char instruction[instructionLength];
            std::fill(instruction, instruction + instructionLength, '?');
            
            bool validInstruction = true;

            // Iterate over the barcode to see if this length is valid
            for (int i = 0; i < barcode.length(); i++) {
                // Ignore ?s since they won't invalidate this instruction
                if (barcode[i] != '?') {
                    // If we have a mismatch between the barcode and our instruction that invalidates this instruction length
                    if (instruction[i % instructionLength] != '?' && barcode[i] != instruction[i % instructionLength]) {
                        validInstruction = false;
                        break;
                    }

                    // Set the instruction
                    instruction[i % instructionLength] = barcode[i];
                }
            }

            if (validInstruction) {
                solutionFound = true;
                answer += instructionLength;
                break;
            }
        }

        // If we didn't find a solution, our instruction is just the length of the barcode
        if (!solutionFound) {
            answer += barcode.length();
        }
    }

    std::cout << answer << std::endl;
    return 0;
}