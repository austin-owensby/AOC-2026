Imports System.IO

Module Program
    Sub Main()
        ' Read input into 2D array
        Dim circuit As New List(Of List(Of Char))

        Dim sr As New StreamReader("input.txt")

        Do While sr.Peek() >= 0
            circuit.Add(sr.ReadLine().ToList())
        Loop
        sr.Close()

        ' Keep looping until we've settled
        Dim hasChanges As Boolean

        Do
            hasChanges = False

            ' Loop over each character
            For y = 0 To circuit.Count - 1
                For x = 0 To circuit(y).Count - 1
                    ' Check if we can replace this character
                    Dim value = circuit(y)(x)

                    If value = "." Then
                        Dim placed = AttemptToPlaceTrace(x, y, circuit)
                        hasChanges = hasChanges Or placed
                    End If
                Next
            Next
        Loop Until hasChanges = False

        ' Calculate the answer
        Dim answer As Long = 0
        For y = 0 To circuit.Count - 1
            For x = 0 To circuit(y).Count - 1
                Dim value = circuit(y)(x)

                ' Increase our answer by print time
                Select Case (value)
                    Case "|"
                        answer += 2 * (1 + y + x * 1000)
                    Case "-"
                        answer += 3 * (1 + y + x * 1000)
                    Case "F"
                        answer += 5 * (1 + y + x * 1000)
                    Case "7"
                        answer += 7 * (1 + y + x * 1000)
                    Case "L"
                        answer += 11 * (1 + y + x * 1000)
                    Case "J"
                        answer += 13 * (1 + y + x * 1000)
                End Select
            Next
        Next

        Console.WriteLine(answer)
    End Sub

    Function AttemptToPlaceTrace(x As Integer, y As Integer, circuit As List(Of List(Of Char))) As Boolean
        Dim neighbors = GetNeighbors(x, y, circuit)

        ' If we have two 0s or two 2s, then we can place the trace
        If (neighbors(0) = 0 And neighbors(1) = 0) Or (neighbors(2) = 2 And neighbors(3) = 2) Then
            circuit(y)(x) = "F"
        End If

        If (neighbors(1) = 0 And neighbors(2) = 0) Or (neighbors(0) = 2 And neighbors(3) = 2) Then
            circuit(y)(x) = "7"
        End If

        If (neighbors(2) = 0 And neighbors(3) = 0) Or (neighbors(0) = 2 And neighbors(1) = 2) Then
            circuit(y)(x) = "J"
        End If

        If (neighbors(0) = 0 And neighbors(3) = 0) Or (neighbors(1) = 2 And neighbors(2) = 2) Then
            circuit(y)(x) = "L"
        End If

        If (neighbors(0) = 0 And neighbors(2) = 0) Or (neighbors(1) = 2 And neighbors(3) = 2) Then
            circuit(y)(x) = "|"
        End If

        If (neighbors(1) = 0 And neighbors(3) = 0) Or (neighbors(0) = 2 And neighbors(2) = 2) Then
            circuit(y)(x) = "-"
        End If

        ' If the value of the trace has changed we've placed it
        Return circuit(y)(x) <> "."
    End Function

    Function GetNeighbors(x As Integer, y As Integer, circuit As List(Of List(Of Char))) As Integer()
        ' 0 means can't connect
        ' 1 means can connect
        ' 2 means must connect
        Dim neighbors = {0, 0, 0, 0}

        ' Neighbor to the left
        If x > 0 Then
            If circuit(y)(x - 1) = "." Then
                neighbors(0) = 1
            ElseIf "-FL".Contains(circuit(y)(x - 1)) Then
                neighbors(0) = 2
            End If
        End If

        ' Neighbor above
        If y > 0 Then
            If circuit(y - 1)(x) = "." Then
                neighbors(1) = 1
            ElseIf "|F7".Contains(circuit(y - 1)(x)) Then
                neighbors(1) = 2
            End If
        End If

        ' Neighbor to the right
        If x < circuit(0).Count - 1 Then
            If circuit(y)(x + 1) = "." Then
                neighbors(2) = 1
            ElseIf "-7J".Contains(circuit(y)(x + 1)) Then
                neighbors(2) = 2
            End If
        End If

        ' Neighbor below
        If y < circuit.Count - 1 Then
            If circuit(y + 1)(x) = "." Then
                neighbors(3) = 1
            ElseIf "|JL".Contains(circuit(y + 1)(x)) Then
                neighbors(3) = 2
            End If
        End If

        Return neighbors
    End Function
End Module
