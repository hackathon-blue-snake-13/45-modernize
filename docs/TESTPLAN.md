# COBOL Student Account Management System - Test Plan

## Test Cases

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-001 | View Initial Balance | Application started | 1. Run the COBOL application<br>2. Select Option 1 (View Balance) | Display current balance of 1000.00 | Displayed "Current balance: 001000.00" | Pass | Initial balance verified correctly |
| TC-002 | Credit Account | Balance = 1000.00 | 1. Select Option 2 (Credit Account)<br>2. Enter amount: 500.00<br>3. Verify new balance | Display confirmation message with new balance of 1500.00 | Displayed "Amount credited. New balance: 001500.00" | Pass | Credit operation works correctly |
| TC-003 | View Balance After Credit | Credit of 500.00 completed | 1. Select Option 1 (View Balance)<br>2. Verify balance reflects the credit | Display current balance of 1500.00 | Displayed "Current balance: 001500.00" | Pass | Balance persistence verified |
| TC-004 | Valid Debit Transaction | Balance = 1500.00 | 1. Select Option 3 (Debit Account)<br>2. Enter amount: 300.00<br>3. Verify new balance | Display confirmation message with new balance of 1200.00 | Displayed "Amount debited. New balance: 001200.00" | Pass | Valid debit operation works correctly |
| TC-005 | View Balance After Debit | Debit of 300.00 completed | 1. Select Option 1 (View Balance)<br>2. Verify balance reflects the debit | Display current balance of 1200.00 | Displayed "Current balance: 001200.00" | Pass | Balance updated correctly after debit |
| TC-006 | Attempt Debit with Insufficient Funds | Balance = 1200.00 | 1. Select Option 3 (Debit Account)<br>2. Enter amount: 2000.00<br>3. Verify balance unchanged | Display error message "Insufficient funds for this debit." and balance remains 1200.00 | Displayed "Insufficient funds for this debit." | Pass | Insufficient funds validation works |
| TC-007 | Verify Balance After Failed Debit | Failed debit of 2000.00 attempted | 1. Select Option 1 (View Balance)<br>2. Verify balance still 1200.00 | Display current balance of 1200.00 (unchanged) | Displayed "Current balance: 001200.00" | Pass | Balance correctly preserved after failed transaction |
| TC-008 | Exit Program | Application running with any balance | 1. Select Option 4 (Exit)<br>2. Verify program terminates gracefully | Display "Exiting the program. Goodbye!" and exit | Displayed "Exiting the program. Goodbye!" and terminated | Pass | Program exit works correctly |

## Summary

**Total Test Cases**: 8  
**Passed**: 8  
**Failed**: 0  
**Success Rate**: 100%

All test cases have passed successfully. The COBOL Student Account Management System functions correctly according to all business requirements.
