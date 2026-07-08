//pages/login.page.ts
import { Locator, Page, expect} from '@playwright/test';

/**
 * Login Page Object
 * 
 * Purpose:
 * - centralize login page selectors and actions
 * - make tests more readable and maintainable by abstracting login logic
 */
export class LoginPage {
    readonly page: Page;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly signInButton: Locator;
    readonly errorMessage: Locator;

    constructor (page: Page) {
        this.page = page;
        this.emailInput = page.getByTestId('login-email');
        this.passwordInput = page.getByTestId('login-password');
        this.signInButton = page.getByRole('button', { name: 'Login' });
        this.errorMessage = page.getByTestId('flash-message');
    }

    async goto(): Promise<void> {
        await this.page.goto('/login');

    }

    async expectLoaded(): Promise<void> {
        await expect(this.emailInput).toBeVisible();
        await expect(this.passwordInput).toBeVisible();
        await expect(this.signInButton).toBeVisible();
    }

    async login (email: string, password:string): Promise<void> {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.signInButton.click();
    }

    async expectErrorMessage(message: string): Promise<void> {
        await expect(this.errorMessage).toBeVisible();
        await expect(this.errorMessage).toContainText(message);
    }

}