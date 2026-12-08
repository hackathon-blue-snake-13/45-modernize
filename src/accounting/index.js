#!/usr/bin/env node

/**
 * COBOL to Node.js Modernization
 * Student Account Management System
 * 
 * This application preserves the business logic from the original COBOL application:
 * - main.cob (MainProgram): User interface and menu handling
 * - operations.cob (Operations): Business logic execution
 * - data.cob (DataProgram): Persistent data storage
 */

const readline = require('readline');

// ============================================================================
// DATA LAYER (Equivalent to DataProgram in COBOL)
// ============================================================================

class AccountDataStore {
  constructor() {
    // Initial balance: 1000.00 (equivalent to PIC 9(6)V99 in COBOL)
    this.storageBalance = 1000.00;
  }

  /**
   * READ operation: Retrieve current account balance
   * Equivalent to CALL 'DataProgram' USING 'READ', FINAL-BALANCE
   */
  read() {
    return this.storageBalance;
  }

  /**
   * WRITE operation: Update account balance with new value
   * Equivalent to CALL 'DataProgram' USING 'WRITE', FINAL-BALANCE
   */
  write(newBalance) {
    this.storageBalance = newBalance;
  }

  /**
   * Reset balance to initial value
   */
  reset() {
    this.storageBalance = 1000.00;
  }
}

// ============================================================================
// BUSINESS LOGIC LAYER (Equivalent to Operations in COBOL)
// ============================================================================

class AccountOperations {
  constructor(dataStore) {
    this.dataStore = dataStore;
  }

  /**
   * TOTAL operation: View current balance
   * Equivalent to EVALUATE 'TOTAL ' in operations.cob
   */
  viewBalance() {
    const balance = this.dataStore.read();
    return this.formatBalance(balance);
  }

  /**
   * CREDIT operation: Add funds to account
   * Equivalent to EVALUATE 'CREDIT' in operations.cob
   * 
   * Flow:
   * 1. Read current balance
   * 2. Add amount to balance
   * 3. Write new balance back to storage
   */
  creditAccount(amount) {
    if (amount <= 0) {
      return { success: false, message: 'Credit amount must be positive.' };
    }

    const currentBalance = this.dataStore.read();
    const newBalance = currentBalance + amount;
    this.dataStore.write(newBalance);

    return {
      success: true,
      message: `Amount credited. New balance: ${this.formatBalance(newBalance)}`
    };
  }

  /**
   * DEBIT operation: Withdraw funds from account
   * Equivalent to EVALUATE 'DEBIT ' in operations.cob
   * 
   * Flow:
   * 1. Read current balance
   * 2. Check if balance >= amount (insufficient funds validation)
   * 3. If sufficient: subtract amount and write new balance
   * 4. If insufficient: reject transaction and return error
   */
  debitAccount(amount) {
    if (amount <= 0) {
      return { success: false, message: 'Debit amount must be positive.' };
    }

    const currentBalance = this.dataStore.read();

    // Business Rule: Insufficient Funds Protection
    // Equivalent to: IF FINAL-BALANCE >= AMOUNT
    if (currentBalance < amount) {
      return {
        success: false,
        message: 'Insufficient funds for this debit.'
      };
    }

    // Transaction is valid - subtract amount and persist
    const newBalance = currentBalance - amount;
    this.dataStore.write(newBalance);

    return {
      success: true,
      message: `Amount debited. New balance: ${this.formatBalance(newBalance)}`
    };
  }

  /**
   * Format balance to match COBOL output format
   * COBOL format: PIC 9(6)V99 (e.g., 001000.00)
   */
  formatBalance(balance) {
    return balance.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
}

// ============================================================================
// PRESENTATION LAYER (Equivalent to MainProgram in COBOL)
// ============================================================================

class AccountMenuUI {
  constructor(operations) {
    this.operations = operations;
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: false
    });
    this.continueFlag = true;
    this.inputQueue = [];
    this.currentInputIndex = 0;

    // Set up line listener for non-interactive mode
    this.rl.on('line', (line) => {
      this.inputQueue.push(line.trim());
    });

    this.rl.on('close', () => {
      this.continueFlag = false;
    });
  }

  /**
   * Get next input from queue (for testing) or prompt user (interactive)
   */
  async getInput(prompt) {
    return new Promise((resolve) => {
      if (this.inputQueue.length > this.currentInputIndex) {
        const input = this.inputQueue[this.currentInputIndex];
        this.currentInputIndex++;
        this.display(prompt);
        this.display(input);
        resolve(input);
      } else {
        // Interactive mode
        this.rl.question(prompt, (answer) => {
          resolve(answer.trim());
        });
      }
    });
  }

  /**
   * Display text to console
   */
  display(text) {
    console.log(text);
  }

  /**
   * Display menu options
   * Equivalent to DISPLAY statements in main.cob
   */
  displayMenu() {
    this.display('--------------------------------');
    this.display('Account Management System');
    this.display('1. View Balance');
    this.display('2. Credit Account');
    this.display('3. Debit Account');
    this.display('4. Exit');
    this.display('--------------------------------');
  }

  /**
   * Handle menu choice 1: View Balance
   * Equivalent to WHEN 1: CALL 'Operations' USING 'TOTAL '
   */
  async handleViewBalance() {
    const result = this.operations.viewBalance();
    this.display(`Current balance: ${result}`);
  }

  /**
   * Handle menu choice 2: Credit Account
   * Equivalent to WHEN 2: CALL 'Operations' USING 'CREDIT'
   */
  async handleCreditAccount() {
    const amountStr = await this.getInput('Enter credit amount: ');
    const amount = parseFloat(amountStr);

    if (isNaN(amount)) {
      this.display('Invalid amount entered.');
      return;
    }

    const result = this.operations.creditAccount(amount);
    this.display(result.message);
  }

  /**
   * Handle menu choice 3: Debit Account
   * Equivalent to WHEN 3: CALL 'Operations' USING 'DEBIT '
   */
  async handleDebitAccount() {
    const amountStr = await this.getInput('Enter debit amount: ');
    const amount = parseFloat(amountStr);

    if (isNaN(amount)) {
      this.display('Invalid amount entered.');
      return;
    }

    const result = this.operations.debitAccount(amount);
    this.display(result.message);
  }

  /**
   * Process menu choice
   * Equivalent to EVALUATE USER-CHOICE in main.cob
   */
  async processMenuChoice(choice) {
    switch (choice) {
      case '1':
        await this.handleViewBalance();
        break;
      case '2':
        await this.handleCreditAccount();
        break;
      case '3':
        await this.handleDebitAccount();
        break;
      case '4':
        this.continueFlag = false;
        break;
      default:
        this.display('Invalid choice, please select 1-4.');
    }
  }

  /**
   * Main program loop
   * Equivalent to PERFORM UNTIL CONTINUE-FLAG = 'NO' in main.cob
   */
  async run() {
    while (this.continueFlag) {
      this.displayMenu();
      const choice = await this.getInput('Enter your choice (1-4): ');
      await this.processMenuChoice(choice);
    }

    this.display('Exiting the program. Goodbye!');
    this.rl.close();
  }
}

// ============================================================================
// APPLICATION ENTRY POINT
// ============================================================================

async function main() {
  // Initialize layers (mimicking COBOL program structure)
  const dataStore = new AccountDataStore();      // DataProgram equivalent
  const operations = new AccountOperations(dataStore); // Operations equivalent
  const ui = new AccountMenuUI(operations);      // MainProgram equivalent

  // Run the application
  await ui.run();
}

// Start the application
if (require.main === module) {
  main().catch(error => {
    console.error('Application error:', error);
    process.exit(1);
  });
}

// Export for testing
module.exports = { AccountDataStore, AccountOperations, AccountMenuUI };
