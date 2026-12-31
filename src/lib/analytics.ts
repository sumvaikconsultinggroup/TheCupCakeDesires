/** GA4 property of The Cupcake Desire. Do not use another client's ID here. */
export const GA4_ID = 'G-92H6MSX00Q'

/**
 * Pages that must not reach GA4: the admin, customer accounts, and pages whose
 * address holds a customer's private order or review link.
 * Kept as a string because it is also used inside the inline tag script.
 */
export const PRIVATE_PATH_PATTERN =
  '^/(admin|my-order|review|orders|account|account-billing|account-password|account-wallet)(/|$)'

export function isPrivatePath(pathname: string) {
  return new RegExp(PRIVATE_PATH_PATTERN).test(pathname)
}

/**
 * Runs before gtag('config'). Turns GA4 off on private pages, on the first load
 * and on in-app navigation. Only GA4 is affected: Google Ads keeps its own tag.
 */
export const GA4_PRIVACY_SNIPPET = `
            (function(){
              var key = 'ga-disable-${GA4_ID}';
              var priv = new RegExp('${PRIVATE_PATH_PATTERN}');
              function update(url){
                try { window[key] = priv.test(new URL(url || location.href, location.href).pathname); } catch (e) {}
              }
              update();
              ['pushState', 'replaceState'].forEach(function(name){
                var original = history[name];
                history[name] = function(state, title, url){
                  update(url);
                  return original.apply(this, arguments);
                };
              });
              window.addEventListener('popstate', function(){ update(); }, true);
            })();`
