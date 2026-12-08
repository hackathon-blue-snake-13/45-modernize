# COBOL Student Account Management System - Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Architecture](#architecture)
3. [Program Documentation](#program-documentation)
4. [Data Structures](#data-structures)
5. [Business Rules](#business-rules)
6. [Program Flow](#program-flow)
7. [Inter-Program Communication](#inter-program-communication)

---

## System Overview

The COBOL Student Account Management System is a menu-driven batch application designed to manage student financial accounts. The system provides functionality for:

- **Balance Inquiry**: View the current account balance
- **Credit Operations**: Add funds to an account
- **Debit Operations**: Withdraw funds from an account with validation

### Key Characteristics
- Written in COBOL (legacy language)
- Implements persistent data storage for account balances
- Includes validation logic to prevent insufficient funds withdrawals
- Uses a command-line menu interface for user interaction

---

## Architecture

The system is organized into three primary COBOL programs that work together in a hierarchical structure:

```
┌─────────────────────────┐
│   MainProgram (main.cob)│  <- Entry point, user interface
└────────────┬────────────┘
             │ CALL
             ▼
┌─────────────────────────┐
│ Operations (operations) │  <- Business logic executor
└────────────┬────────────┘
             │ CALL
             ▼
┌─────────────────────────┐
│DataProgram (data.cob)   │  <- Persistent storage
└─────────────────────────┘
```

Each program is modular and communicates via COBOL's CALL statement, passing data through LINKAGE SECTIONS.

---

## Program Documentation

### 1. MainProgram (main.cob)

**Purpose**: Entry point and user interface dispatcher for the account management system.

**Responsibility**: 
- Presents an interactive menu to the user
- Accepts user input (menu selections 1-4)
- Routes user choices to the Operations program
- Maintains the program loop until user exits

**Key Functions**:

| Function | Operation Code | Description |
|----------|---|---|
| **View Balance** | 1 / 'TOTAL' | Displays the current account balance |
| **Credit Account** | 2 / 'CREDIT' | Adds funds to the account |
| **Debit Account** | 3 / 'DEBIT' | Removes funds from the account |
| **Exit Program** | 4 | Terminates the application |

**Working Storage Variables**:
- `USER-CHOICE` (PIC 9): Stores the numeric menu selection (1-4)
- `CONTINUE-FLAG` (PIC X(3)): Controls the main loop ('YES'/'NO')

**Menu Display Format**:
```
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4):
```

**Business Logic**:
- Uses EVALUATE statement to process menu choices
- Maintains loop until user selects exit (choice 4)
- Passes operation codes to Operations program as strings ('TOTAL ', 'CREDIT', 'DEBIT ')
- Displays error message for invalid selections (not 1-4)

---

### 2. Operations (operations.cob)

**Purpose**: Core business logic engine that processes financial transactions and balance inquiries.

**Responsibility**:
- Executes account operations (view balance, credit, debit)
- Manages transaction logic and amount entry
- Implements business validation (insufficient funds check)
- Communicates with DataProgram for persistent storage

**Key Functions**:

#### **TOTAL (Balance Inquiry)**
- Retrieves current balance from DataProgram
- Displays the balance to the user
- No validation required

#### **CREDIT (Add Funds)**
- Prompts user to enter credit amount
- Retrieves current balance from DataProgram
- Adds the credit amount to the balance
- Writes updated balance back to DataProgram
- Displays confirmation message with new balance

#### **DEBIT (Withdraw Funds)**
- Prompts user to enter debit amount
- Retrieves current balance from DataProgram
- **Validates**: Checks if `FINAL-BALANCE >= AMOUNT`
  - **If sufficient funds**: Subtracts amount, writes to storage, displays confirmation
  - **If insufficient funds**: Displays error message, does NOT perform transaction
- This validation prevents account overdrafts

**Working Storage Variables**:
- `OPERATION-TYPE` (PIC X(6)): Stores the operation code ('TOTAL', 'CREDIT', 'DEBIT ')
- `AMOUNT` (PIC 9(6)V99): Stores transaction amount (up to 999999.99)
- `FINAL-BALANCE` (PIC 9(6)V99): Current account balance (initialized to 1000.00)

**Business Logic Flow**:
```
IF Operation = 'TOTAL'
    Read balance and display

ELSE IF Operation = 'CREDIT'
    Read balance
    Accept credit amount
    Add amount to balance
    Write balance
    Display new balance

ELSE IF Operation = 'DEBIT'
    Read balance
    Accept debit amount
    IF balance >= amount
        Subtract amount
        Write balance
        Display new balance
    ELSE
        Display insufficient funds error
    END-IF
END-IF
```

---

### 3. DataProgram (data.cob)

**Purpose**: Persistent data storage layer for student account balances.

**Responsibility**:
- Maintains the authoritative account balance in working storage
- Provides READ operations to retrieve current balance
- Provides WRITE operations to update balance after transactions
- Acts as a data abstraction layer between Operations and storage

**Key Functions**:

| Operation | Code | Purpose |
|-----------|------|---------|
| **READ** | 'READ' | Retrieves current account balance |
| **WRITE** | 'WRITE' | Updates account balance with new value |

**Working Storage Variables**:
- `STORAGE-BALANCE` (PIC 9(6)V99): The persistent account balance (initialized to 1000.00)
  - This variable maintains state between transactions within a session
  - Maximum value: 999999.99 (up to 6 digits, 2 decimal places)
- `OPERATION-TYPE` (PIC X(6)): Stores the operation received from caller

**Linkage Section (Parameters)**:
- `PASSED-OPERATION` (PIC X(6)): Receives operation type from caller
- `BALANCE` (PIC 9(6)V99): Reference to balance value being read or written

**Data Flow**:
```
INCOMING CALL
    PASSED-OPERATION = 'READ'/'WRITE'
    BALANCE = current/new value
        ↓
IF READ:
    Copy STORAGE-BALANCE → BALANCE (output)
ELSE IF WRITE:
    Copy BALANCE → STORAGE-BALANCE (persist)
        ↓
RETURN TO CALLER
```

**Key Design Pattern**: The DATA DIVISION approach uses the Linkage Section to exchange data with calling programs, following standard COBOL inter-program communication patterns.

---

## Data Structures

### Account Balance Format
- **Data Type**: Packed Decimal (Numeric with decimals)
- **Definition**: `PIC 9(6)V99`
  - `9(6)` = 6 digit positions (integer part, up to 999,999)
  - `V` = Implied decimal point (not stored, but conceptually between digits)
  - `99` = 2 decimal places (cents)
- **Range**: 0.00 to 999,999.99
- **Initial Value**: 1000.00 (starting balance for new student accounts)
- **Precision**: Accurate to the cent

### Transaction Amount Format
- **Definition**: `PIC 9(6)V99`
- **Same as balance format** (identical data structure)
- **Allows transactions up to** 999,999.99

### Operation Type Format
- **Definition**: `PIC X(6)`
- **Valid Values**:
  - `'TOTAL '` = Balance inquiry (6 characters with trailing space)
  - `'CREDIT'` = Add funds (6 characters)
  - `'DEBIT '` = Withdraw funds (6 characters with trailing space)
  - `'READ'` = Internal operation to retrieve balance
  - `'WRITE'` = Internal operation to update balance

---

## Business Rules

### Student Account Rules

#### 1. **Initial Balance**
- Every new student account starts with a balance of **1000.00** (currency units)
- This is defined in the DataProgram's STORAGE-BALANCE

#### 2. **Insufficient Funds Protection**
- **Rule**: Debit (withdrawal) transactions cannot reduce the balance below zero
- **Implementation**: The Operations program validates that `FINAL-BALANCE >= AMOUNT` before processing debit
- **User Feedback**: If insufficient funds, the system displays "Insufficient funds for this debit." and does NOT process the transaction
- **Business Impact**: Prevents account overdrafts and maintains data integrity

#### 3. **Transaction Processing**
- Both **CREDIT** (deposit) and **DEBIT** (withdrawal) operations are immediately persisted to storage
- Transactions update the STORAGE-BALANCE in DataProgram
- Balance changes persist across the entire program session until exit
- **Note**: Current implementation is session-based; balance resets to 1000.00 on program restart (no external persistent database)

#### 4. **Operation Authorization**
- All balance inquiries and transactions must go through the menu interface (MainProgram)
- The Operations program acts as the gatekeeper for all business logic
- DataProgram is not directly callable by the user—only through Operations

#### 5. **Balance Inquiry**
- Students can view their current balance at any time via the 'View Balance' menu option
- Balance display is real-time (reflected immediately after any transaction)

#### 6. **Transaction Types Allowed**
- **Credit Transactions**: Unlimited (any positive amount up to 999,999.99)
- **Debit Transactions**: Limited by available balance (insufficient funds check applies)
- **No transaction fees or interest**: Simple transfer of funds

---

## Program Flow

### Main Program Execution Flow

```
START
  │
  ├─→ Initialize CONTINUE-FLAG = 'YES'
  │
  └─→ LOOP (PERFORM UNTIL CONTINUE-FLAG = 'NO')
      │
      ├─→ Display Menu
      │
      ├─→ Accept User Choice (1-4)
      │
      ├─→ EVALUATE Choice
      │   ├─ When 1: CALL Operations USING 'TOTAL '
      │   ├─ When 2: CALL Operations USING 'CREDIT'
      │   ├─ When 3: CALL Operations USING 'DEBIT '
      │   ├─ When 4: MOVE 'NO' TO CONTINUE-FLAG (Exit loop)
      │   └─ When OTHER: Display "Invalid choice" error
      │
      ├─→ [Operations program executes]
      │
      └─→ Loop back to menu display
      
  END LOOP
  │
  ├─→ Display "Exiting the program. Goodbye!"
  │
  └─→ STOP RUN (Terminate program)
```

### Operation Execution Flow (Operations Program)

#### **TOTAL (Balance Inquiry)**
```
Receive 'TOTAL ' from MainProgram
  │
  ├─→ CALL DataProgram USING 'READ', FINAL-BALANCE
  │   (Retrieves current balance from STORAGE-BALANCE)
  │
  ├─→ DISPLAY "Current balance: " FINAL-BALANCE
  │
  └─→ RETURN to MainProgram
```

#### **CREDIT (Deposit)**
```
Receive 'CREDIT' from MainProgram
  │
  ├─→ DISPLAY "Enter credit amount: "
  │
  ├─→ ACCEPT AMOUNT (from user)
  │
  ├─→ CALL DataProgram USING 'READ', FINAL-BALANCE
  │   (Get current balance)
  │
  ├─→ ADD AMOUNT TO FINAL-BALANCE
  │   (Calculate new balance)
  │
  ├─→ CALL DataProgram USING 'WRITE', FINAL-BALANCE
  │   (Persist new balance)
  │
  ├─→ DISPLAY "Amount credited. New balance: " FINAL-BALANCE
  │
  └─→ RETURN to MainProgram
```

#### **DEBIT (Withdrawal)**
```
Receive 'DEBIT ' from MainProgram
  │
  ├─→ DISPLAY "Enter debit amount: "
  │
  ├─→ ACCEPT AMOUNT (from user)
  │
  ├─→ CALL DataProgram USING 'READ', FINAL-BALANCE
  │   (Get current balance)
  │
  ├─→ IF FINAL-BALANCE >= AMOUNT
  │   │
  │   ├─→ SUBTRACT AMOUNT FROM FINAL-BALANCE
  │   │   (Calculate new balance)
  │   │
  │   ├─→ CALL DataProgram USING 'WRITE', FINAL-BALANCE
  │   │   (Persist new balance)
  │   │
  │   └─→ DISPLAY "Amount debited. New balance: " FINAL-BALANCE
  │
  ├─→ ELSE (Insufficient funds)
  │   │
  │   └─→ DISPLAY "Insufficient funds for this debit."
  │       (Transaction NOT processed)
  │
  └─→ RETURN to MainProgram
```

---

## Inter-Program Communication

### CALL and LINKAGE Mechanism

This system uses COBOL's inter-program communication features to pass data between programs:

#### **CALL Statement Syntax**
```cobol
CALL 'ProgramName' USING parameter1 parameter2 ...
```

#### **Parameter Passing via LINKAGE SECTION**

**From MainProgram to Operations**:
```cobol
CALL 'Operations' USING 'TOTAL '
CALL 'Operations' USING 'CREDIT'
CALL 'Operations' USING 'DEBIT '
```
- Passes a single parameter: the operation type (string)
- Operations receives this in its LINKAGE SECTION's `PASSED-OPERATION`

**From Operations to DataProgram**:
```cobol
CALL 'DataProgram' USING 'READ', FINAL-BALANCE
CALL 'DataProgram' USING 'WRITE', FINAL-BALANCE
```
- Passes two parameters:
  1. Operation type ('READ' or 'WRITE')
  2. Balance value (passed by reference for READ; passed by value or reference for WRITE)

### GOBACK Statement
- Each program ends with `GOBACK` to return control to the calling program
- MainProgram ends with `STOP RUN` to terminate the entire application

### Data Flow Across Programs

```
User Input (MainProgram)
        │
        ├─→ Menu Choice (numeric)
        │
        ├─→ Conversion to Operation String
        │   ('TOTAL ', 'CREDIT', 'DEBIT ')
        │
        └─→ CALL Operations USING operation_string
            │
            ├─→ Operations processes logic
            │   (may retrieve user input like amount)
            │
            └─→ CALL DataProgram USING operation_type, balance_value
                │
                ├─→ DataProgram reads/writes STORAGE-BALANCE
                │
                └─→ GOBACK to Operations (with updated balance)
                    │
                    └─→ Operations displays result
                    │
                    └─→ GOBACK to MainProgram
                        │
                        └─→ Menu redisplays for next choice
```

### Why This Architecture?

1. **Separation of Concerns**:
   - MainProgram: User interface only
   - Operations: Business logic only
   - DataProgram: Persistence only

2. **Maintainability**: Changes to business rules only affect Operations program

3. **Reusability**: Operations and DataProgram could theoretically be called from other programs

4. **Testability**: Each program can be tested independently by mocking the calls

---

## Sequence Diagrams

### Complete Application Flow Diagram

This Mermaid diagram illustrates the complete data flow through the system, showing interactions between the user, MainProgram, Operations, and DataProgram:

```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram<br/>(main.cob)
    participant Ops as Operations<br/>(operations.cob)
    participant Data as DataProgram<br/>(data.cob)

    Note over User,Data: SYSTEM INITIALIZATION
    Data->>Data: STORAGE-BALANCE = 1000.00

    Note over User,Data: USER REQUESTS BALANCE (TOTAL)
    User->>Main: Select Option 1
    Main->>Ops: CALL 'Operations'<br/>USING 'TOTAL '
    Ops->>Data: CALL 'DataProgram'<br/>USING 'READ', FINAL-BALANCE
    Data->>Data: Move STORAGE-BALANCE<br/>to FINAL-BALANCE
    Data-->>Ops: Return with balance value
    Ops-->>Main: Display "Current balance: 1000.00"
    Main-->>User: Show result

    Note over User,Data: USER REQUESTS CREDIT (DEPOSIT)
    User->>Main: Select Option 2
    Main->>Ops: CALL 'Operations'<br/>USING 'CREDIT'
    Ops->>User: Prompt "Enter credit amount: "
    User->>Ops: Enter 500.00
    Ops->>Data: CALL 'DataProgram'<br/>USING 'READ', FINAL-BALANCE
    Data->>Data: Move STORAGE-BALANCE<br/>to FINAL-BALANCE
    Data-->>Ops: Return balance (1000.00)
    Ops->>Ops: ADD 500.00 TO FINAL-BALANCE<br/>(Result: 1500.00)
    Ops->>Data: CALL 'DataProgram'<br/>USING 'WRITE', FINAL-BALANCE
    Data->>Data: Move FINAL-BALANCE<br/>to STORAGE-BALANCE (1500.00)
    Data-->>Ops: Persist complete
    Ops-->>Main: Display "Amount credited.<br/>New balance: 1500.00"
    Main-->>User: Show result

    Note over User,Data: USER REQUESTS DEBIT (WITHDRAWAL)
    User->>Main: Select Option 3
    Main->>Ops: CALL 'Operations'<br/>USING 'DEBIT '
    Ops->>User: Prompt "Enter debit amount: "
    User->>Ops: Enter 2000.00
    Ops->>Data: CALL 'DataProgram'<br/>USING 'READ', FINAL-BALANCE
    Data->>Data: Move STORAGE-BALANCE<br/>to FINAL-BALANCE
    Data-->>Ops: Return balance (1500.00)
    Ops->>Ops: IF FINAL-BALANCE (1500.00)<br/>>= AMOUNT (2000.00)?<br/>NO - Insufficient funds
    Ops-->>Main: Display "Insufficient funds<br/>for this debit."
    Main-->>User: Show error (No transaction)

    Note over User,Data: USER REQUESTS VALID DEBIT
    User->>Main: Select Option 3
    Main->>Ops: CALL 'Operations'<br/>USING 'DEBIT '
    Ops->>User: Prompt "Enter debit amount: "
    User->>Ops: Enter 300.00
    Ops->>Data: CALL 'DataProgram'<br/>USING 'READ', FINAL-BALANCE
    Data->>Data: Move STORAGE-BALANCE<br/>to FINAL-BALANCE
    Data-->>Ops: Return balance (1500.00)
    Ops->>Ops: IF FINAL-BALANCE (1500.00)<br/>>= AMOUNT (300.00)?<br/>YES - Sufficient funds
    Ops->>Ops: SUBTRACT 300.00 FROM<br/>FINAL-BALANCE<br/>(Result: 1200.00)
    Ops->>Data: CALL 'DataProgram'<br/>USING 'WRITE', FINAL-BALANCE
    Data->>Data: Move FINAL-BALANCE<br/>to STORAGE-BALANCE (1200.00)
    Data-->>Ops: Persist complete
    Ops-->>Main: Display "Amount debited.<br/>New balance: 1200.00"
    Main-->>User: Show result

    Note over User,Data: USER EXITS
    User->>Main: Select Option 4
    Main->>Main: CONTINUE-FLAG = 'NO'
    Main-->>User: Display "Exiting...<br/>Goodbye!"
    Main->>Main: STOP RUN
```

### Key Data Flow Observations

1. **Initialization Phase**
   - DataProgram sets STORAGE-BALANCE to 1000.00 at startup
   - This is the persistent storage that all operations reference

2. **Read Operations (Balance Inquiry)**
   - Operations requests DataProgram to READ current balance
   - DataProgram returns STORAGE-BALANCE value
   - Operations displays result without modifying storage

3. **Write Operations (Credit/Debit)**
   - Operations first reads current balance
   - Performs calculation (addition or subtraction)
   - Writes new balance back to storage via DataProgram
   - DataProgram persists to STORAGE-BALANCE
   - Balance changes are immediately reflected in next operation

4. **Validation Flow (Debit with Insufficient Funds)**
   - System reads current balance before processing
   - Compares balance against requested amount
   - If insufficient: Displays error, NO transaction processed
   - If sufficient: Proceeds with debit and persistence

5. **Menu Loop**
   - MainProgram continuously displays menu until exit
   - Each menu choice triggers one complete operation sequence
   - System returns to menu after each operation (except exit)

---

## Summary

The COBOL Student Account Management System demonstrates a classic three-tier architecture pattern adapted to COBOL's inter-program communication capabilities. Key highlights:

- **Simple yet effective**: Menu-driven interface suitable for batch processing
- **Data integrity**: Validation prevents overdrafts
- **Modular design**: Clear separation between UI, business logic, and data storage
- **Initial balance**: 1000.00 for all student accounts
- **Persistent within session**: Balance maintained until program termination

This documentation serves as a foundation for modernizing this legacy system to contemporary technologies and architectures.
