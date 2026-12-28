#!/usr/bin/env python3
"""Merge, deploy, tag and release. Run only by GitHub Actions (ci.yml and deploy.yml).

  release.py merge --pr N --head SHA           merge a PR whose checks passed, then start the deploy
  release.py tag                               after the deploy: tag and release each version that has none
  release.py notify --pr N --result RESULT     write on the PR whether it went out (GitHub mails the owner)

Needs GH_TOKEN, GITHUB_REPOSITORY, GITHUB_SERVER_URL and GITHUB_RUN_ID.
"""
import argparse
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def run(*args):
    print("+", " ".join(args), flush=True)
    r = subprocess.run(args, cwd=ROOT)
    if r.returncode != 0:
        sys.exit(r.returncode)


def version():
    with open(os.path.join(ROOT, "package.json"), encoding="utf-8") as f:
        return json.load(f)["version"]


def message(result, ver, run_url):
    if result == "success":
        return f"✅ גרסה {ver} באוויר, עם תג ו-Release. [הריצה]({run_url})"
    if result == "cancelled":
        return f"גרסה {ver}: הפריסה הוחלפה בפריסה חדשה יותר. [הריצה]({run_url})"
    return f"❌ נכשל, הגרסה לא יצאה. [מה קרה]({run_url})"


def merge(repo, pr, head):
    # A merge commit, like the ones before it: release-tags.sh reads the release title from it.
    # --match-head-commit: only the code that was checked goes in.
    run("gh", "pr", "merge", pr, "--repo", repo, "--merge", "--delete-branch", "--match-head-commit", head)
    run("gh", "workflow", "run", "deploy.yml", "--repo", repo, "--ref", "main", "-f", f"pr={pr}")


def notify(repo, pr, result):
    url = f"{os.environ['GITHUB_SERVER_URL']}/{repo}/actions/runs/{os.environ['GITHUB_RUN_ID']}"
    run("gh", "pr", "comment", pr, "--repo", repo, "--body", message(result, version(), url))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("step", choices=["merge", "tag", "notify"])
    p.add_argument("--pr")
    p.add_argument("--head")
    p.add_argument("--result")
    a = p.parse_args()
    if a.step == "tag":
        return run("bash", "scripts/release-tags.sh")
    if not (a.pr or "").isdigit():
        p.error("--pr needs a number")
    repo = os.environ["GITHUB_REPOSITORY"]
    if a.step == "merge":
        if not a.head:
            p.error("merge needs --head")
        return merge(repo, a.pr, a.head)
    return notify(repo, a.pr, a.result)


if __name__ == "__main__":
    main()
