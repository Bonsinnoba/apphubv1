import requests
import re
from collections import Counter
from bs4 import BeautifulSoup
from urllib.parse import urlparse

def normalize_url(value: str) -> str:
    parsed = urlparse(value)
    if parsed.scheme and parsed.netloc:
        return value
    return f"https://{value}"

def seo_audit_worker(url: str):
    """Worker for Professional SEO Auditing."""
    target_url = normalize_url(url.strip())
    import json
    try:
        response = requests.get(target_url, timeout=20, headers={"User-Agent": "AppHub-SEO-Auditor/1.0"})
        response.raise_for_status()
    except Exception as exc:
        return json.dumps({"error": str(exc)}).encode(), "audit_error.json", "application/json"

    # Use the comprehensive helper
    try:
        result = _perform_local_audit(url)
    except Exception as exc:
        return json.dumps({"error": str(exc)}).encode(), "audit_error.json", "application/json"

    import json
    return json.dumps(result).encode(), "seo_audit.json", "application/json"

def _perform_local_audit(url: str) -> dict:
    """Helper for internal audit used by workers and sync functions."""
    target_url = normalize_url(url.strip())
    response = requests.get(target_url, timeout=20, headers={"User-Agent": "AppHub-SEO-Auditor/1.0"})
    response.raise_for_status()
    
    session = requests.Session()
    session.headers.update({"User-Agent": "AppHub-SEO-Auditor/1.0"})
    
    try:
        start_time = __import__('time').time()
        response = session.get(target_url, timeout=20)
        end_time = __import__('time').time()
        response.raise_for_status()
    except Exception as exc:
        raise Exception(f"Failed to fetch initial page: {str(exc)}")
    
    soup = BeautifulSoup(response.text, "html.parser")
    parsed_url = urlparse(target_url)
    root_url = f"{parsed_url.scheme}://{parsed_url.netloc}"
    
    # 1. Metadata
    title_tag = soup.find("title")
    title_text = title_tag.get_text(strip=True) if title_tag else ""
    meta_description_tag = soup.find("meta", attrs={"name": "description"})
    meta_description = (meta_description_tag.get("content", "") if meta_description_tag else "").strip()
    
    # 2. Robots.txt & Sitemap
    robots_url = f"{root_url}/robots.txt"
    robots_txt_exists = False
    sitemap_found = False
    try:
        robots_res = session.get(robots_url, timeout=5)
        if robots_res.status_code == 200:
            robots_txt_exists = True
            if "sitemap" in robots_res.text.lower():
                sitemap_found = True
    except:
        pass

    # 3. Indexing Analysis
    meta_robots = soup.find("meta", attrs={"name": "robots"})
    noindex_meta = "noindex" in (meta_robots.get("content", "").lower() if meta_robots else "")
    noindex_header = "noindex" in response.headers.get("X-Robots-Tag", "").lower()
    indexing_allowed = not (noindex_meta or noindex_header)
    
    # 4. Heading Hierarchy
    h1_count = len(soup.find_all("h1"))
    h2_count = len(soup.find_all("h2"))
    h3_count = len(soup.find_all("h3"))
    h4_count = len(soup.find_all("h4"))
    h5_count = len(soup.find_all("h5"))
    h6_count = len(soup.find_all("h6"))
    
    # 5. Media & Resources & Next-Gen Formats
    images = soup.find_all("img")
    images_missing_alt = len([img for img in images if not (img.get("alt") or "").strip()])
    next_gen_count = len([img for img in images if any(ext in (img.get("src") or "").lower() for ext in [".webp", ".avif", ".svg"])])
    script_count = len(soup.find_all("script"))
    style_count = len(soup.find_all("link", attrs={"rel": "stylesheet"}))
    
    # 6. Links & Broken Link check
    all_links = soup.find_all("a", href=True)
    domain = parsed_url.netloc
    internal_links = []
    external_links = []
    for l in all_links:
        href = l["href"]
        # Handle relative links
        if href.startswith("/"):
            href = f"{root_url}{href}"
        
        l_parsed = urlparse(href)
        if not l_parsed.netloc or l_parsed.netloc == domain:
            internal_links.append(href)
        else:
            external_links.append(href)
    
    broken_links = []
    # Sample 5 internal links for 404 check
    for link in internal_links[:5]:
        try:
            l_res = session.head(link, timeout=3, allow_redirects=True)
            if l_res.status_code >= 400:
                broken_links.append({"url": link, "status": l_res.status_code})
        except:
             pass

    # 7. Technical Flags
    canonical_present = bool(soup.find("link", attrs={"rel": "canonical"}))
    has_og = bool(soup.find("meta", attrs={"property": "og:title"}))
    has_twitter = bool(soup.find("meta", attrs={"name": "twitter:card"}))
    schema_org = bool(soup.find("script", attrs={"type": "application/ld+json"}))
    viewport_meta = bool(soup.find("meta", attrs={"name": "viewport"}))
    html_tag = soup.find("html")
    language = html_tag.get("lang", "Unknown") if html_tag else "Unknown"
    is_https = target_url.startswith("https")
    hsts_enabled = "strict-transport-security" in response.headers
    
    # 8. Content analysis & Keywords
    text = soup.get_text()
    raw_words = re.findall(r'\w+', text.lower())
    stop_words = {'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'to', 'of', 'for', 'with', 'in', 'on', 'at', 'by', 'this', 'that', 'it', 'from', 'with', 'your', 'that', 'this'}
    meaningful_words = [w for w in raw_words if len(w) > 3 and w not in stop_words and not w.isdigit()]
    word_freq = Counter(meaningful_words)
    top_keywords = [item[0] for item in word_freq.most_common(10)]
    
    # 9. Local SEO Detection
    local_schema = bool(soup.find("script", attrs={"type": "application/ld+json"}, string=re.compile(r"LocalBusiness|Organization|PostalAddress", re.I)))
    # Simple NAP check (Name, Address, Phone) - looking for phone number patterns
    phone_pattern = re.compile(r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}')
    has_phone = bool(phone_pattern.search(text))
    is_local_ready = local_schema or has_phone
    
    # 10. Authority Signals
    social_domains = ['twitter.com', 'facebook.com', 'linkedin.com', 'instagram.com', 'youtube.com']
    social_links = [l for l in external_links if any(sd in l for sd in social_domains)]
    auth_score = 50 # Base score
    auth_score += len(social_links) * 5
    if hsts_enabled: auth_score += 10
    if schema_org: auth_score += 10
    auth_score = min(100, auth_score)
    
    word_count = len(raw_words)
    reading_time = max(1, word_count // 200)
    
    # 11. Scoring & Recommendations
    recommendations = []
    score = 100
    
    title_length_ok = 10 < len(title_text) <= 60
    desc_length_ok = 50 < len(meta_description) <= 160
    
    if not indexing_allowed:
        recommendations.append("CRITICAL: Indexing is blocked by 'noindex' tag/header")
        score -= 50

    if not title_text: 
        recommendations.append("Critical: Missing page title")
        score -= 20
    elif not title_length_ok:
        recommendations.append(f"High: Page title length suboptimal ({len(title_text)} chars). Ideal is 10-60.")
        score -= 10

    if not meta_description: 
        recommendations.append("Critical: Missing meta description")
        score -= 20
    elif not desc_length_ok:
        recommendations.append(f"Medium: Meta description length suboptimal ({len(meta_description)} chars). Ideal is 50-160.")
        score -= 5

    if h1_count == 0: 
        recommendations.append("High: No H1 tag found (essential for SEO)")
        score -= 15
    elif h1_count > 1:
        recommendations.append("Medium: Multiple H1 tags detected (only 1 unique H1 recommended)")
        score -= 5
    
    if len(broken_links) > 0:
        recommendations.append(f"High: {len(broken_links)} broken internal links detected")
        score -= 15

    if next_gen_count < len(images) * 0.5:
        recommendations.append("Low: Many images use legacy formats. Consider WebP/AVIF.")
        score -= 5

    if not robots_txt_exists:
        recommendations.append("Medium: robots.txt file not found at root")
        score -= 5

    if robots_txt_exists and not sitemap_found:
        recommendations.append("Medium: No Sitemap specified in robots.txt")
        score -= 5

    if not viewport_meta:
        recommendations.append("High: Missing viewport meta (Mobile issue)")
        score -= 15
        
    if not is_https:
        recommendations.append("Critical: Page is not served over HTTPS")
        score -= 20

    try:
        from plugins.llm import get_llm
        pipe = get_llm()
        metrics_summary = (
            f"URL: {target_url}\n"
            f"Title: {title_text}\n"
            f"Description: {meta_description}\n"
            f"H1 Count: {h1_count}\n"
            f"Word Count: {word_count}\n"
            f"Broken Links: {len(broken_links)}\n"
            f"HTTPS: {is_https}\n"
            f"Mobile Viewport: {viewport_meta}\n"
            f"Missing Alt Text: {images_missing_alt}\n"
            f"Keywords: {', '.join(top_keywords)}\n"
        )
        system_prompt = (
            "You are an expert SEO auditor. Provide exactly 4 highly actionable, contextual SEO recommendations "
            "based strictly on the provided website metrics. Output ONLY the 4 recommendations as a plain text string with each recommendation on a new line. Do not use markdown prefixes like * or -."
        )
        user_prompt = f"Website Metrics:\n{metrics_summary}\n\nProvide the 4 recommendations, separated by newlines."
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        generation = pipe(messages, max_new_tokens=300, temperature=0.3, return_full_text=False)
        ai_recommendations_text = generation[0]['generated_text'].strip()
        
        ai_recommendations = [line.strip().lstrip('1234567890.- ') for line in ai_recommendations_text.split('\n') if line.strip()]
        if len(ai_recommendations) >= 2:
            recommendations = ai_recommendations[:5]
    except Exception as e:
        print("AI SEO Auditing failed, falling back to static recommendations.", e)

    return {
        "url": target_url,
        "title": title_text,
        "title_length_ok": title_length_ok,
        "description": meta_description,
        "description_length_ok": desc_length_ok,
        "score": max(0, score),
        "status": "Healthy" if score > 85 else "Needs Improvement" if score > 60 else "Critical SEO Failure",
        "h1_count": h1_count,
        "h2_count": h2_count,
        "h3_count": h3_count,
        "h4_count": h4_count,
        "h5_count": h5_count,
        "h6_count": h6_count,
        "image_count": len(images),
        "missing_alt_count": images_missing_alt,
        "next_gen_image_count": next_gen_count,
        "script_count": script_count,
        "style_count": style_count,
        "internal_link_count": len(internal_links),
        "external_link_count": len(external_links),
        "broken_links": broken_links,
        "top_keywords": top_keywords,
        "robots_txt": robots_txt_exists,
        "sitemap": sitemap_found,
        "indexing_allowed": indexing_allowed,
        "canonical": canonical_present,
        "og_meta": has_og,
        "twitter_cards": has_twitter,
        "schema_markup": schema_org,
        "viewport": viewport_meta,
        "language": language,
        "is_https": is_https,
        "hsts": hsts_enabled,
        "word_count": word_count,
        "reading_time": reading_time,
        "response_time": round(end_time - start_time, 3),
        "local_seo_ready": is_local_ready,
        "authority_score": auth_score,
        "social_links_count": len(social_links),
        "recommendations": recommendations[:8]
    }

def seo_compare_worker(url1: str, url2: str):
    """Worker for Professional SEO Comparison."""
    import json
    try:
        audit1 = _perform_local_audit(url1)
        audit2 = _perform_local_audit(url2)
        
        # Calculate Content Gap (Keywords in audit2 but not in audit1)
        k1 = set(audit1.get("top_keywords", []))
        k2 = set(audit2.get("top_keywords", []))
        content_gap = list(k2 - k1)
        
        competitive_strategy = ""
        try:
            from plugins.llm import get_llm
            pipe = get_llm()
            system_prompt = "You are an expert SEO analyst. Write a 2-3 sentence competitive SEO strategy summarizing the differences between two websites."
            user_prompt = (
                f"Site 1 ({audit1['url']}) Score: {audit1['score']}, Keywords: {', '.join(k1)}\n"
                f"Site 2 ({audit2['url']}) Score: {audit2['score']}, Keywords: {', '.join(k2)}\n"
                f"Content Gap (Site 2 has but Site 1 lacks): {', '.join(content_gap)}\n\n"
                f"Write the competitive strategy:"
            )
            messages = [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ]
            generation = pipe(messages, max_new_tokens=200, temperature=0.4, return_full_text=False)
            competitive_strategy = generation[0]['generated_text'].strip()
        except Exception as e:
            print("AI SEO Compare failed:", e)
            competitive_strategy = "Focus on acquiring these content gap keywords."
            
        result = {
            "audit1": audit1,
            "audit2": audit2,
            "delta_score": audit1["score"] - audit2["score"],
            "content_gap": content_gap[:6],
            "competitive_strategy": competitive_strategy
        }
        return json.dumps(result).encode(), "seo_compare.json", "application/json"
    except Exception as exc:
        return json.dumps({"error": str(exc)}).encode(), "compare_error.json", "application/json"
