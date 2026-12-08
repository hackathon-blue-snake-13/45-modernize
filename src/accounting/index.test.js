/**
 * Unit Tests for Student Account Management System
 * 
 * These tests mirror the scenarios documented in docs/TESTPLAN.md
 * Testing the modernized Node.js application against COBOL business logic
 * 
 * Test Coverage:
 * - TC-001: View Initial Balance
 * - TC-002: Credit Account
 * - TC-003: View Balance After Credit
 * - TC-004: Valid Debit Transaction
 * - TC-005: View Balance After Debit
 * - TC-006: Attempt Debit with Insufficient Funds
 * - TC-007: Verify Balance After Failed Debit
 * - TC-008: Exit Program
 * 
 * Additional Coverage:
 * - Integration tests for complete transaction sequences
 * - Edge cases and boundary conditions
 * - Business rules validation
 */

// Import classes from main application
const { AccountDataStore, AccountOperations, AccountMenuUI } = require('./index');

// ============================================================================
// TEST SUITE
// ============================================================================

describe('Student Account Management System', () => {
  let dataStore;
  let operations;

  /**
   * Setup: Create fresh instances before each test
   * This ensures test isolation and prevents state leakage
   */
  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  /**
   * TC-001: View Initial Balance
   * Pre-condition: Application started
   * Expected: Display current balance of 1000.00
   */
  describe('TC-001: View Initial Balance', () => {
    test('should display initial balance of 1000.00 when application starts', () => {
      const balance = operations.viewBalance();
      expect(balance).toBe('1,000.00');
    });

    test('should return exact numeric value of 1000.00 from data store', () => {
      const rawBalance = dataStore.read();
      expect(rawBalance).toBe(1000.00);
    });

    test('should maintain precision with two decimal places', () => {
      const balance = operations.viewBalance();
      expect(balance).toMatch(/\d+\.\d{2}$/);
    });
  });

  /**
   * TC-002: Credit Account
   * Pre-condition: Balance = 1000.00
   * Test Steps: Select Option 2, Enter amount 500.00
   * Expected: Display confirmation with new balance of 1500.00
   */
  describe('TC-002: Credit Account', () => {
    test('should credit 500.00 to initial balance and return success', () => {
      const result = operations.creditAccount(500.00);

      expect(result.success).toBe(true);
      expect(result.message).toContain('Amount credited');
      expect(result.message).toContain('1,500.00');
    });

    test('should update balance from 1000.00 to 1500.00 after credit', () => {
      operations.creditAccount(500.00);
      const newBalance = dataStore.read();

      expect(newBalance).toBe(1500.00);
    });

    test('should persist the credit amount in storage', () => {
      operations.creditAccount(500.00);
      const storedBalance = operations.viewBalance();

      expect(storedBalance).toBe('1,500.00');
    });

    test('should handle credit with positive amounts only', () => {
      const result = operations.creditAccount(-100);

      expect(result.success).toBe(false);
      expect(result.message).toContain('must be positive');
    });

    test('should handle zero credit amount', () => {
      const result = operations.creditAccount(0);

      expect(result.success).toBe(false);
    });
  });

  /**
   * TC-003: View Balance After Credit
   * Pre-condition: Credit of 500.00 completed
   * Expected: Display current balance of 1500.00
   */
  describe('TC-003: View Balance After Credit', () => {
    test('should display updated balance after credit operation', () => {
      operations.creditAccount(500.00);
      const balance = operations.viewBalance();

      expect(balance).toBe('1,500.00');
    });

    test('should reflect persistent state across multiple reads', () => {
      operations.creditAccount(500.00);

      const balance1 = operations.viewBalance();
      const balance2 = operations.viewBalance();

      expect(balance1).toBe(balance2);
      expect(balance1).toBe('1,500.00');
    });

    test('should accurately persist and retrieve credited balance', () => {
      operations.creditAccount(500.00);
      const rawBalance = dataStore.read();

      expect(rawBalance).toBe(1500.00);
    });
  });

  /**
   * TC-004: Valid Debit Transaction
   * Pre-condition: Balance = 1500.00
   * Test Steps: Select Option 3, Enter amount 300.00
   * Expected: Display confirmation with new balance of 1200.00
   */
  describe('TC-004: Valid Debit Transaction', () => {
    beforeEach(() => {
      // Set up pre-condition: balance = 1500.00
      dataStore.write(1500.00);
    });

    test('should debit 300.00 from balance of 1500.00 and return success', () => {
      const result = operations.debitAccount(300.00);

      expect(result.success).toBe(true);
      expect(result.message).toContain('Amount debited');
      expect(result.message).toContain('1,200.00');
    });

    test('should update balance from 1500.00 to 1200.00 after debit', () => {
      operations.debitAccount(300.00);
      const newBalance = dataStore.read();

      expect(newBalance).toBe(1200.00);
    });

    test('should persist the debit amount in storage', () => {
      operations.debitAccount(300.00);
      const storedBalance = operations.viewBalance();

      expect(storedBalance).toBe('1,200.00');
    });

    test('should perform correct arithmetic: 1500 - 300 = 1200', () => {
      const initialBalance = dataStore.read();
      operations.debitAccount(300.00);
      const finalBalance = dataStore.read();

      expect(finalBalance).toBe(initialBalance - 300.00);
    });
  });

  /**
   * TC-005: View Balance After Debit
   * Pre-condition: Debit of 300.00 completed (balance now 1200.00)
   * Expected: Display current balance of 1200.00
   */
  describe('TC-005: View Balance After Debit', () => {
    beforeEach(() => {
      dataStore.write(1500.00);
      operations.debitAccount(300.00);
    });

    test('should display updated balance after debit operation', () => {
      const balance = operations.viewBalance();

      expect(balance).toBe('1,200.00');
    });

    test('should reflect correct balance across multiple operations', () => {
      // Verify initial state before debit
      dataStore.write(1500.00);
      expect(operations.viewBalance()).toBe('1,500.00');

      // Perform debit
      operations.debitAccount(300.00);
      expect(operations.viewBalance()).toBe('1,200.00');

      // Verify persistence
      expect(operations.viewBalance()).toBe('1,200.00');
    });

    test('should accurately persist and retrieve debited balance', () => {
      const rawBalance = dataStore.read();

      expect(rawBalance).toBe(1200.00);
    });
  });

  /**
   * TC-006: Attempt Debit with Insufficient Funds
   * Pre-condition: Balance = 1200.00
   * Test Steps: Select Option 3, Enter amount 2000.00
   * Expected: Error message, balance remains 1200.00
   * 
   * Business Rule: Insufficient Funds Protection
   * This is the critical rule preventing overdrafts
   */
  describe('TC-006: Attempt Debit with Insufficient Funds', () => {
    beforeEach(() => {
      dataStore.write(1200.00);
    });

    test('should reject debit of 2000.00 when balance is 1200.00', () => {
      const result = operations.debitAccount(2000.00);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Insufficient funds');
    });

    test('should NOT debit from account when insufficient funds', () => {
      const initialBalance = dataStore.read();
      operations.debitAccount(2000.00);
      const finalBalance = dataStore.read();

      expect(finalBalance).toBe(initialBalance);
    });

    test('should protect against overdrafts', () => {
      const balanceBefore = dataStore.read();

      // Attempt to withdraw more than available
      operations.debitAccount(2000.00);

      const balanceAfter = dataStore.read();

      expect(balanceAfter).toBe(balanceBefore);
      expect(balanceBefore).toBe(1200.00);
    });

    test('should validate insufficient funds before any transaction', () => {
      // Test boundary: amount exactly equals balance (should succeed)
      let result = operations.debitAccount(1200.00);
      expect(result.success).toBe(true);

      // Reset and test boundary: amount just over balance (should fail)
      dataStore.write(1200.00);
      result = operations.debitAccount(1200.01);
      expect(result.success).toBe(false);
    });

    test('should handle negative amounts appropriately', () => {
      const result = operations.debitAccount(-500);

      expect(result.success).toBe(false);
      expect(result.message).toContain('must be positive');
    });
  });

  /**
   * TC-007: Verify Balance After Failed Debit
   * Pre-condition: Failed debit of 2000.00 attempted
   * Expected: Balance remains 1200.00 (unchanged)
   * 
   * This verifies that failed transactions don't alter state
   */
  describe('TC-007: Verify Balance After Failed Debit', () => {
    beforeEach(() => {
      dataStore.write(1200.00);
      // Attempt and fail the debit
      operations.debitAccount(2000.00);
    });

    test('should maintain balance of 1200.00 after failed debit attempt', () => {
      const balance = operations.viewBalance();

      expect(balance).toBe('1,200.00');
    });

    test('should preserve state after rejected transaction', () => {
      const rawBalance = dataStore.read();

      expect(rawBalance).toBe(1200.00);
    });

    test('should not allow any balance modification on insufficient funds', () => {
      const originalBalance = dataStore.read();

      // Multiple failed attempts should not change balance
      operations.debitAccount(2000.00);
      operations.debitAccount(2000.00);
      operations.debitAccount(2000.00);

      expect(dataStore.read()).toBe(originalBalance);
    });

    test('should allow valid debit after a failed attempt', () => {
      // Balance is 1200.00, failed debit was attempted for 2000.00
      const result = operations.debitAccount(300.00);

      expect(result.success).toBe(true);
      expect(dataStore.read()).toBe(900.00);
    });
  });

  /**
   * TC-008: Exit Program
   * Pre-condition: Application running with any balance
   * Expected: Program terminates gracefully
   * 
   * Note: This test verifies the application logic is designed
   * to support graceful exit. The actual exit behavior is
   * handled by the UI layer (AccountMenuUI).
   */
  describe('TC-008: Exit Program', () => {
    test('should maintain data integrity before exit', () => {
      // Verify balance is accessible and valid
      const balance = operations.viewBalance();

      expect(balance).toBe('1,000.00');
      expect(typeof balance).toBe('string');
    });

    test('should preserve final state for any balance value', () => {
      dataStore.write(5000.50);
      const balance = operations.viewBalance();

      expect(balance).toBe('5,000.50');
    });

    test('should allow state inspection at exit time', () => {
      // Simulate various operations then verify state
      operations.creditAccount(500.00);
      operations.debitAccount(200.00);

      const finalBalance = dataStore.read();

      expect(finalBalance).toBe(1300.00);
    });
  });

  // ============================================================================
  // INTEGRATION TESTS: Multiple Operations in Sequence
  // ============================================================================

  describe('Integration Tests: Complete Transaction Sequence', () => {
    /**
     * Full workflow test matching the COBOL test execution
     * This mirrors the exact sequence from docs/TESTPLAN.md:
     * 1. View (1000.00)
     * 2. Credit 500 (1500.00)
     * 3. View (1500.00)
     * 4. Debit 300 (1200.00)
     * 5. View (1200.00)
     * 6. Debit 2000 (Rejected, 1200.00)
     * 7. View (1200.00)
     * 8. Exit
     */
    test('should execute complete transaction sequence correctly', () => {
      // TC-001: View initial balance
      let balance = operations.viewBalance();
      expect(balance).toBe('1,000.00');

      // TC-002: Credit 500.00
      let result = operations.creditAccount(500.00);
      expect(result.success).toBe(true);

      // TC-003: View balance after credit
      balance = operations.viewBalance();
      expect(balance).toBe('1,500.00');

      // TC-004: Valid debit of 300.00
      result = operations.debitAccount(300.00);
      expect(result.success).toBe(true);

      // TC-005: View balance after debit
      balance = operations.viewBalance();
      expect(balance).toBe('1,200.00');

      // TC-006: Attempt insufficient debit of 2000.00
      result = operations.debitAccount(2000.00);
      expect(result.success).toBe(false);

      // TC-007: Verify balance unchanged after failed debit
      balance = operations.viewBalance();
      expect(balance).toBe('1,200.00');

      // TC-008: Verify state ready for exit
      const finalBalance = dataStore.read();
      expect(finalBalance).toBe(1200.00);
    });

    test('should handle multiple credits and debits in sequence', () => {
      // Initial: 1000.00
      let balance = operations.viewBalance();
      expect(balance).toBe('1,000.00');

      // Credit 300
      operations.creditAccount(300.00);
      balance = operations.viewBalance();
      expect(balance).toBe('1,300.00');

      // Credit 200
      operations.creditAccount(200.00);
      balance = operations.viewBalance();
      expect(balance).toBe('1,500.00');

      // Debit 150
      operations.debitAccount(150.00);
      balance = operations.viewBalance();
      expect(balance).toBe('1,350.00');

      // Debit 350
      operations.debitAccount(350.00);
      balance = operations.viewBalance();
      expect(balance).toBe('1,000.00');
    });

    test('should maintain precision through multiple operations', () => {
      operations.creditAccount(123.45);
      operations.creditAccount(234.56);
      operations.debitAccount(45.67);

      const balance = operations.viewBalance();
      const expectedBalance = (1000.00 + 123.45 + 234.56 - 45.67).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

      expect(balance).toBe(expectedBalance);
    });
  });

  // ============================================================================
  // EDGE CASES AND BOUNDARY TESTS
  // ============================================================================

  describe('Edge Cases and Boundary Conditions', () => {
    test('should handle exact balance withdrawal', () => {
      dataStore.write(500.00);
      const result = operations.debitAccount(500.00);

      expect(result.success).toBe(true);
      expect(dataStore.read()).toBe(0.00);
    });

    test('should handle very small amounts', () => {
      const result = operations.creditAccount(0.01);

      expect(result.success).toBe(true);
      expect(dataStore.read()).toBe(1000.01);
    });

    test('should handle large amounts', () => {
      const result = operations.creditAccount(999999.99);

      expect(result.success).toBe(true);
      expect(dataStore.read()).toBe(1000.00 + 999999.99);
    });

    test('should handle zero balance after transactions', () => {
      dataStore.write(1000.00);
      operations.debitAccount(1000.00);

      const balance = operations.viewBalance();
      expect(balance).toBe('0.00');
    });

    test('should format balance consistently regardless of value', () => {
      const testValues = [0.00, 1.23, 100.00, 1000.00, 10000.00, 999999.99];

      testValues.forEach(value => {
        dataStore.write(value);
        const formatted = operations.viewBalance();
        // Format includes commas and exactly 2 decimal places
        expect(formatted).toMatch(/\d+\.\d{2}$/);
      });
    });
  });

  // ============================================================================
  // BUSINESS RULES VALIDATION
  // ============================================================================

  describe('Business Rules Validation', () => {
    test('BR-001: Initial balance must be 1000.00', () => {
      const freshStore = new AccountDataStore();
      expect(freshStore.read()).toBe(1000.00);
    });

    test('BR-002: Credit operations must add unlimited funds', () => {
      const result1 = operations.creditAccount(10000.00);
      expect(result1.success).toBe(true);

      const result2 = operations.creditAccount(99999.99);
      expect(result2.success).toBe(true);

      const finalBalance = dataStore.read();
      expect(finalBalance).toBe(1000.00 + 10000.00 + 99999.99);
    });

    test('BR-003: Debit operations must validate insufficient funds', () => {
      dataStore.write(500.00);

      const result = operations.debitAccount(1000.00);
      expect(result.success).toBe(false);
      expect(dataStore.read()).toBe(500.00);
    });

    test('BR-004: Failed transactions must not modify state', () => {
      const originalBalance = dataStore.read();

      operations.debitAccount(2000.00); // Will fail
      operations.creditAccount(-100.00); // Will fail
      operations.debitAccount(-500.00); // Will fail

      expect(dataStore.read()).toBe(originalBalance);
    });

    test('BR-005: Successful transactions must persist immediately', () => {
      operations.creditAccount(500.00);
      const balance1 = dataStore.read();

      // Create new operations instance with same data store
      const operations2 = new AccountOperations(dataStore);
      const balance2 = operations2.viewBalance();

      expect(balance1).toBe(1500.00);
      expect(balance2).toBe('1,500.00');
    });

    test('BR-006: All operations must maintain decimal precision to 2 places', () => {
      dataStore.write(123.45);
      const balance = operations.viewBalance();

      expect(balance).toMatch(/\.45$/);
      expect(balance).not.toMatch(/\.\d{3,}$/);
    });
  });
});
