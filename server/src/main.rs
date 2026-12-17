use axum::Router;
use std::{env, net::SocketAddr};
use tower_http::{services::ServeDir, trace::TraceLayer};

#[tokio::main]
async fn main() {
    let port = env::var("PORT").ok().and_then(|value| value.parse().ok()).unwrap_or(3000);
    let app = Router::new().fallback_service(ServeDir::new("/site").append_index_html_on_directories(true)).layer(TraceLayer::new_for_http());
    let address = SocketAddr::from(([0, 0, 0, 0], port));
    let listener = tokio::net::TcpListener::bind(address).await.unwrap();
    println!("homelab-server listening on {address}");
    axum::serve(listener, app).await.unwrap();
}
