/**
 * GitHub Integration
 * Handles GitHub API calls and webhooks
 */

interface GitHubConfig {
  token: string;
  webhookSecret?: string;
}

interface GitHubIssue {
  number: number;
  title: string;
  body: string;
  state: 'open' | 'closed';
  html_url: string;
  created_at: string;
  updated_at: string;
  labels: Array<{ name: string; color: string }>;
  assignee?: { login: string; avatar_url: string };
}

interface GitHubWebhookEvent {
  action: string;
  repository: {
    full_name: string;
    html_url: string;
  };
  sender: {
    login: string;
    avatar_url: string;
  };
  [key: string]: any;
}

class GitHubClient {
  private config: GitHubConfig;
  private baseUrl = 'https://api.github.com';

  constructor(config: GitHubConfig) {
    this.config = config;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: HeadersInit = {
      'Authorization': `token ${this.config.token}`,
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'Capibridge',
    };

    const response = await fetch(url, {
      ...options,
      headers: { ...headers, ...options.headers },
    });

    if (!response.ok) {
      const error = await response.json() as { message?: string };
      throw new Error(error.message || 'GitHub API error');
    }

    return response.json();
  }

  // Issues
  async createIssue(owner: string, repo: string, title: string, body: string, labels?: string[]): Promise<GitHubIssue> {
    return this.request<GitHubIssue>(`/repos/${owner}/${repo}/issues`, {
      method: 'POST',
      body: JSON.stringify({ title, body, labels }),
    });
  }

  async getIssue(owner: string, repo: string, issueNumber: number): Promise<GitHubIssue> {
    return this.request<GitHubIssue>(`/repos/${owner}/${repo}/issues/${issueNumber}`);
  }

  async updateIssue(owner: string, repo: string, issueNumber: number, updates: Partial<GitHubIssue>): Promise<GitHubIssue> {
    return this.request<GitHubIssue>(`/repos/${owner}/${repo}/issues/${issueNumber}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  async closeIssue(owner: string, repo: string, issueNumber: number): Promise<GitHubIssue> {
    return this.updateIssue(owner, repo, issueNumber, { state: 'closed' });
  }

  async addComment(owner: string, repo: string, issueNumber: number, body: string) {
    return this.request(`/repos/${owner}/${repo}/issues/${issueNumber}/comments`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    });
  }

  // Webhooks
  async createWebhook(owner: string, repo: string, url: string, events: string[] = ['push', 'pull_request']): Promise<any> {
    return this.request(`/repos/${owner}/${repo}/hooks`, {
      method: 'POST',
      body: JSON.stringify({
        name: 'web',
        active: true,
        events,
        config: {
          url,
          content_type: 'json',
          secret: this.config.webhookSecret,
        },
      }),
    });
  }

  async listWebhooks(owner: string, repo: string): Promise<any[]> {
    return this.request(`/repos/${owner}/${repo}/hooks`);
  }

  async deleteWebhook(owner: string, repo: string, webhookId: number): Promise<void> {
    await this.request(`/repos/${owner}/${repo}/hooks/${webhookId}`, {
      method: 'DELETE',
    });
  }

  // Repository
  async getRepo(owner: string, repo: string): Promise<any> {
    return this.request(`/repos/${owner}/${repo}`);
  }

  async createDeploymentStatus(owner: string, repo: string, deploymentId: number, state: string, description?: string): Promise<any> {
    return this.request(`/repos/${owner}/${repo}/deployments/${deploymentId}/statuses`, {
      method: 'POST',
      body: JSON.stringify({ state, description }),
    });
  }
}

export { GitHubClient };
export type { GitHubConfig, GitHubIssue, GitHubWebhookEvent };
