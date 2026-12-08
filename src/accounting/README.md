# Student Account Management System - Node.js Version

This is a modernized version of the legacy COBOL Student Account Management System, converted from COBOL to Node.js while preserving all original business logic and data integrity.

## Overview

This application manages student financial accounts with the following features:
- View current account balance
- Credit (deposit) funds
- Debit (withdraw) funds with validation
- Insufficient funds protection
- Persistent data storage within session

## Architecture

The application follows a three-tier architecture pattern:

```
┌─────────────────────────┐
│   AccountMenuUI          │  (Equivalent to MainProgram - main.cob)
│   - User Interface       │  - Menu display and user input
│   - Menu Handling        │  - Option routing
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│ AccountOperations       │  (Equivalent to Operations - operations.cob)
│ - Business Logic        │  - Credit/Debit operations
│ - Validation            │  - Balance calculations
│ - Transaction Logic     │  - Insufficient funds check
└────────────┬────────────┘
             │
             ▼
┌─────────────────────────┐
│ AccountDataStore        │  (Equivalent to DataProgram - data.cob)
│ - Data Persistence      │  - READ operation (get balance)
│ - Balance Management    │  - WRITE operation (update balance)
│ - Storage Layer         │  - Initial balance setup
└─────────────────────────┘
```

## Installation

1. Navigate to the accounting directory:
   ```bash
   cd src/accounting
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

### Interactive Mode
```bash
npm start
```

### From Project Root
```bash
cd /workspaces/45-modernize/src/accounting && npm start
```

## Menu Options

1. **View Balance** - Display current account balance
2. **Credit Account** - Add funds to the account
3. **Debit Account** - Withdraw funds from the account (with validation)
4. **Exit** - Terminate the application

## Business Rules

### Initial Balance
- Every account starts with a balance of 1000.00

### Credit Operations
- Credits can be any positive amount
- Credits immediately update the balance
- No upper limit on balance

### Debit Operations
- Debits can only be performed if sufficient funds are available
- If balance < requested debit amount, the transaction is rejected
- Failed debits do not modify the balance
- Balance is updated only after successful validation

### Data Persistence
- All balance changes persist immediately within the session
- Balance changes are reflected in subsequent operations

## Technical Details

### Data Structure
- Balance format: Floating-point number with 2 decimal places
- Equivalent to COBOL PIC 9(6)V99 format
- Range: 0.00 to 999,999.99

### Operation Types
- **READ**: Retrieve current balance from storage
- **WRITE**: Update balance in storage
- **ADD**: Credit operation (balance + amount)
- **SUBTRACT**: Debit operation (balance - amount) with validation

## Comparison with Original COBOL

| Aspect | COBOL (main.cob) | Node.js (index.js) |
|--------|---|---|
| Menu Display | DISPLAY statements | console.log() |
| User Input | ACCEPT statement | readline module |
| Menu Loop | PERFORM UNTIL | async while loop |
| Menu Options | EVALUATE statement | switch statement |
| Menu Choice 1 | CALL 'Operations' USING 'TOTAL ' | operations.viewBalance() |
| Menu Choice 2 | CALL 'Operations' USING 'CREDIT' | operations.creditAccount(amount) |
| Menu Choice 3 | CALL 'Operations' USING 'DEBIT ' | operations.debitAccount(amount) |
| Menu Choice 4 | MOVE 'NO' TO CONTINUE-FLAG | ui.continueFlag = false |
| Program Exit | STOP RUN | process.exit() |

## Example Usage

```
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 1
Current balance: 1,000.00
--------------------------------
Account Management System
...
Enter your choice (1-4): 2
Enter credit amount: 500
Amount credited. New balance: 1,500.00
--------------------------------
...
Enter your choice (1-4): 4
Exiting the program. Goodbye!
```

## Testing

The application can be tested by providing input via stdin:

```bash
echo -e "1\n2\n500\n1\n3\n300\n1\n3\n2000\n1\n4" | npm start
```

This runs through the same test sequence as the COBOL version:
1. View initial balance
2. Credit 500
3. View balance
4. Debit 300
5. View balance
6. Attempt debit 2000 (insufficient funds)
7. View balance
8. Exit

## Future Enhancements

- Database integration for persistent storage across sessions
- Multiple user accounts
- Transaction history/logging
- API layer for web integration
- Authentication and authorization
- Audit trail for compliance
- Real-time balance notifications

## Documentation

- See `docs/README.md` for detailed COBOL application documentation
- See `docs/TESTPLAN.md` for test cases and expected results
- See `docs/SEQUENCE_DIAGRAM` in README.md for data flow diagrams
