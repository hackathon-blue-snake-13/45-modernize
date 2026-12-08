# COBOL Student Account Management System - Test Plan

## Overview

This document outlines the test plan for the COBOL Student Account Management System, including test scenarios, expected outcomes, and test results.

## Table of Contents
1. [Test Environment](#test-environment)
2. [Test Scenarios](#test-scenarios)
3. [Test Cases](#test-cases)
4. [Test Results](#test-results)
5. [Business Rules Validation](#business-rules-validation)
6. [Known Issues](#known-issues)

---

## Test Environment

### System Requirements
- **Compiler**: GnuCOBOL (cobc)
- **Platform**: Linux/Unix
- **Language**: COBOL
- **Files**: main.cob, operations.cob, data.cob

### Compilation Command
```bash
cobc -x src/cobol/main.cob src/cobol/operations.cob src/cobol/data.cob -o accountsystem
```

### Execution Command
```bash
./accountsystem
```

---

## Test Scenarios

### Scenario 1: Initial State Verification
**Objective**: Verify that the system initializes with correct initial balance

**Steps**:
1. Compile the application
2. Run the application
3. Select Option 1 (View Balance)

**Expected Result**: Display initial balance of 1000.00

---

### Scenario 2: Credit Transaction
**Objective**: Verify that credit (deposit) transactions add funds correctly

**Steps**:
1. Run the application
2. Select Option 2 (Credit Account)
3. Enter credit amount: 500.00
4. Select Option 1 (View Balance)

**Expected Result**: 
- Balance increases from 1000.00 to 1500.00
- Confirmation message displays new balance

---

### Scenario 3: Debit Transaction (Valid)
**Objective**: Verify that debit (withdrawal) transactions with sufficient funds work correctly

**Steps**:
1. Run the application with balance of 1500.00
2. Select Option 3 (Debit Account)
3. Enter debit amount: 300.00
4. Select Option 1 (View Balance)

**Expected Result**:
- Balance decreases from 1500.00 to 1200.00
- Confirmation message displays new balance
- Transaction is processed successfully

---

### Scenario 4: Debit Transaction (Insufficient Funds)
**Objective**: Verify that debit transactions with insufficient funds are rejected

**Steps**:
1. Run the application with balance of 1200.00
2. Select Option 3 (Debit Account)
3. Enter debit amount: 2000.00
4. Select Option 1 (View Balance)

**Expected Result**:
- Error message displays: "Insufficient funds for this debit."
- Balance remains unchanged at 1200.00
- Transaction is NOT processed

---

### Scenario 5: Multiple Transactions
**Objective**: Verify that multiple operations in sequence work correctly and balance is maintained

**Steps**:
1. View initial balance
2. Credit 500.00
3. View balance
4. Debit 300.00
5. View balance
6. Attempt debit 2000.00 (insufficient funds)
7. View balance
8. Exit program

**Expected Result**:
- Initial: 1000.00
- After credit: 1500.00
- After debit: 1200.00
- After failed debit: 1200.00 (unchanged)
- Program exits gracefully

---

### Scenario 6: Menu Navigation
**Objective**: Verify that the menu displays correctly and responds to all options

**Steps**:
1. Run the application
2. Test each menu option (1, 2, 3, 4)
3. Test invalid input (e.g., 5)

**Expected Result**:
- Menu displays all 4 options
- Each option executes its corresponding function
- Invalid input displays error message: "Invalid choice, please select 1-4."
- Program continues to show menu after each operation (except exit)

---

## Test Cases

### TC-001: View Balance - Initial State
| Attribute | Value |
|-----------|-------|
| Test ID | TC-001 |
| Title | View Initial Balance |
| Precondition | Application started |
| Steps | 1. Select Option 1 (View Balance) |
| Expected | Display "Current balance: 001000.00" |
| Status | ✅ PASS |

### TC-002: Credit Transaction
| Attribute | Value |
|-----------|-------|
| Test ID | TC-002 |
| Title | Credit Account with 500.00 |
| Precondition | Balance = 1000.00 |
| Steps | 1. Select Option 2<br>2. Enter amount: 500.00 |
| Expected | Display "Amount credited. New balance: 001500.00" |
| Status | ✅ PASS |

### TC-003: View Balance After Credit
| Attribute | Value |
|-----------|-------|
| Test ID | TC-003 |
| Title | View Balance After Credit |
| Precondition | Credit of 500.00 completed |
| Steps | 1. Select Option 1 (View Balance) |
| Expected | Display "Current balance: 001500.00" |
| Status | ✅ PASS |

### TC-004: Valid Debit Transaction
| Attribute | Value |
|-----------|-------|
| Test ID | TC-004 |
| Title | Debit Account with Valid Amount (300.00) |
| Precondition | Balance = 1500.00 |
| Steps | 1. Select Option 3<br>2. Enter amount: 300.00 |
| Expected | Display "Amount debited. New balance: 001200.00" |
| Status | ✅ PASS |

### TC-005: View Balance After Debit
| Attribute | Value |
|-----------|-------|
| Test ID | TC-005 |
| Title | View Balance After Debit |
| Precondition | Debit of 300.00 completed |
| Steps | 1. Select Option 1 (View Balance) |
| Expected | Display "Current balance: 001200.00" |
| Status | ✅ PASS |

### TC-006: Invalid Debit Transaction (Insufficient Funds)
| Attribute | Value |
|-----------|-------|
| Test ID | TC-006 |
| Title | Attempt Debit with Insufficient Funds (2000.00) |
| Precondition | Balance = 1200.00 |
| Steps | 1. Select Option 3<br>2. Enter amount: 2000.00 |
| Expected | Display "Insufficient funds for this debit."<br>Balance remains 001200.00 |
| Status | ✅ PASS |

### TC-007: Balance Verification After Failed Debit
| Attribute | Value |
|-----------|-------|
| Test ID | TC-007 |
| Title | Verify Balance Unchanged After Failed Debit |
| Precondition | Failed debit of 2000.00 attempted |
| Steps | 1. Select Option 1 (View Balance) |
| Expected | Display "Current balance: 001200.00" |
| Status | ✅ PASS |

### TC-008: Exit Program
| Attribute | Value |
|-----------|-------|
| Test ID | TC-008 |
| Title | Exit Program |
| Precondition | Application running |
| Steps | 1. Select Option 4 (Exit) |
| Expected | Display "Exiting the program. Goodbye!"<br>Program terminates |
| Status | ✅ PASS |

---

## Test Results

### Test Execution Summary

**Date**: December 8, 2026  
**Compiler**: GnuCOBOL  
**Platform**: Linux  
**Total Test Cases**: 8  
**Passed**: 8  
**Failed**: 0  
**Success Rate**: 100%

### Detailed Test Output

```
Test Sequence:
1. View Balance (Initial) .................... ✅ PASS
2. Credit Account (500.00) .................. ✅ PASS
3. View Balance (After Credit) .............. ✅ PASS
4. Debit Account (300.00 - Valid) ........... ✅ PASS
5. View Balance (After Debit) ............... ✅ PASS
6. Debit Account (2000.00 - Insufficient) .. ✅ PASS
7. View Balance (After Failed Debit) ....... ✅ PASS
8. Exit Program ............................ ✅ PASS
```

### Application Output Log

```
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 1
Current balance: 001000.00
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 2
Enter credit amount: 500
Amount credited. New balance: 001500.00
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 1
Current balance: 001500.00
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 3
Enter debit amount: 300
Amount debited. New balance: 001200.00
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 1
Current balance: 001200.00
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 3
Enter debit amount: 2000
Insufficient funds for this debit.
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 1
Current balance: 001200.00
--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 4
Exiting the program. Goodbye!
```

---

## Business Rules Validation

### BR-001: Initial Balance
**Rule**: Every new student account starts with a balance of 1000.00

**Test Status**: ✅ PASS  
**Evidence**: First balance inquiry returns 001000.00

---

### BR-002: Insufficient Funds Protection
**Rule**: Debit transactions cannot reduce balance below zero (insufficient funds check)

**Test Status**: ✅ PASS  
**Evidence**: Attempt to debit 2000.00 from 1200.00 balance results in error message and no transaction

**Error Message Received**: "Insufficient funds for this debit."

---

### BR-003: Transaction Persistence
**Rule**: Credit and debit transactions immediately update the persistent balance

**Test Status**: ✅ PASS  
**Evidence**: 
- After credit of 500.00: balance updates from 1000.00 to 1500.00
- After debit of 300.00: balance updates from 1500.00 to 1200.00
- Failed debit: balance remains unchanged at 1200.00

---

### BR-004: Valid Credit Transactions
**Rule**: Credit (deposit) transactions add funds to the account

**Test Status**: ✅ PASS  
**Evidence**: Credit of 500.00 added to initial balance correctly (1000.00 + 500.00 = 1500.00)

---

### BR-005: Valid Debit Transactions
**Rule**: Debit (withdrawal) transactions subtract funds when balance is sufficient

**Test Status**: ✅ PASS  
**Evidence**: Debit of 300.00 subtracted from balance correctly (1500.00 - 300.00 = 1200.00)

---

### BR-006: Menu Functionality
**Rule**: Application displays menu and correctly routes user selections to operations

**Test Status**: ✅ PASS  
**Evidence**: All menu options (1, 2, 3, 4) function correctly and display appropriate results

---

## Known Issues

None identified during testing. The application functions correctly according to all specifications.

---

## Recommendations for Modernization

Based on this testing, the following areas should be considered during modernization:

1. **Data Persistence**: Current implementation only persists balance within session. Consider:
   - Database integration (SQL, NoSQL)
   - Persistent file storage
   - Transaction logging

2. **User Interface**: Consider modernizing from menu-driven to:
   - REST API endpoints
   - Web UI (HTML/CSS/JavaScript)
   - Mobile application

3. **Input Validation**: Enhance validation:
   - Type checking for amounts
   - Maximum transaction limits
   - User authentication

4. **Error Handling**: Improve error messages:
   - Specific error codes
   - Descriptive error messages
   - Logging for debugging

5. **Scalability**: Current single-session design should be updated to:
   - Multi-user support
   - Concurrent transaction handling
   - Account management for multiple students

6. **Testing**: Implement comprehensive test suites:
   - Unit tests
   - Integration tests
   - Performance tests
   - Security tests

---

## Conclusion

The COBOL Student Account Management System has been successfully tested and verified to meet all specified business requirements. All test cases passed with 100% success rate. The system is ready for modernization efforts.

**Overall Test Result**: ✅ **PASSED**
