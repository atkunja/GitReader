import { Octokit } from '@octokit/rest';

export interface GitHubRepo {
  full_name: string;
  description: string | null;
  updated_at: string;
  default_branch: string;
}

export interface GitHubBranch {
  name: string;
  commit: {
    sha: string;
    commit: {
      author: {
        date: string;
      };
    };
  };
}

export interface GitHubPR {
  number: number;
  title: string;
  created_at: string;
  updated_at: string;
  state: string;
}

export interface GitHubCommit {
  sha: string;
  commit: {
    message: string;
    author: {
      date: string;
    };
  };
}

export class GitHubClient {
  private octokit: Octokit;

  constructor(accessToken: string) {
    this.octokit = new Octokit({ auth: accessToken });
  }

  async getUser() {
    const { data } = await this.octokit.users.getAuthenticated();
    return data;
  }

  async getRepos(): Promise<GitHubRepo[]> {
    const { data } = await this.octokit.repos.listForAuthenticatedUser({
      sort: 'updated',
      per_page: 100,
    });
    return data as GitHubRepo[];
  }

  async getBranches(owner: string, repo: string): Promise<GitHubBranch[]> {
    const { data } = await this.octokit.repos.listBranches({
      owner,
      repo,
      per_page: 100,
    });
    return data as GitHubBranch[];
  }

  async getPullRequests(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'all'): Promise<GitHubPR[]> {
    const { data } = await this.octokit.pulls.list({
      owner,
      repo,
      state,
      per_page: 100,
    });
    return data as GitHubPR[];
  }

  async getCommits(owner: string, repo: string, sha?: string): Promise<GitHubCommit[]> {
    const { data } = await this.octokit.repos.listCommits({
      owner,
      repo,
      sha,
      per_page: 100,
    });
    return data as GitHubCommit[];
  }

  async compareCommits(owner: string, repo: string, base: string, head: string) {
    const { data } = await this.octokit.repos.compareCommits({
      owner,
      repo,
      base,
      head,
    });
    return data;
  }

  async getIssue(owner: string, repo: string, issueNumber: number) {
    const { data } = await this.octokit.issues.get({
      owner,
      repo,
      issue_number: issueNumber,
    });
    return data;
  }
}

export const createGitHubClient = (accessToken: string) => new GitHubClient(accessToken);
