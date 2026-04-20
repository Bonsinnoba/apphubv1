import os
import json
import sys

# Add backend to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from plugins.content_workers import seo_audit_worker, seo_compare_worker

def test_seo_workers():
    print("Testing SEO Audit Worker...")
    # Using a reliable public site for testing
    payload, filename, media_type = seo_audit_worker("example.com")
    print(f"Audit Success! Result: {filename}")
    result = json.loads(payload)
    print(f"URL: {result.get('url')}")
    print(f"Score: {result.get('score')} | Time: {result.get('response_time')}s")
    print(f"Crawlability: Robots={result.get('robots_txt')}, Sitemap={result.get('sitemap')}, Indexing={result.get('indexing_allowed')}")
    print(f"Broken Links: {len(result.get('broken_links', []))}")
    print(f"Technical: HTTPS={result.get('is_https')}, HSTS={result.get('hsts')}")
    print("-" * 20)

    print("Testing SEO Compare Worker...")
    payload_comp, filename_comp, media_type_comp = seo_compare_worker("example.com", "iana.org")
    print(f"Compare Success! Result: {filename_comp}")
    result_comp = json.loads(payload_comp)
    print(f"Audit1 Score: {result_comp['audit1'].get('score')}")
    print(f"Audit2 Score: {result_comp['audit2'].get('score')}")
    print(f"Delta Score: {result_comp.get('delta_score')}")

if __name__ == "__main__":
    test_seo_workers()
