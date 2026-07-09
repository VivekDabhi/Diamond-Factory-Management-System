class JsonWebToken
  ALGORITHM = "HS256".freeze

  def self.encode(payload, expires_at: 24.hours.from_now)
    token_payload = payload.deep_symbolize_keys
    token_payload[:exp] = expires_at.to_i

    JWT.encode(token_payload, secret_key, ALGORITHM)
  end

  def self.decode(token)
    decoded_payload, = JWT.decode(
      token,
      secret_key,
      true,
      algorithm: ALGORITHM
    )

    decoded_payload.with_indifferent_access
  end

  def self.secret_key
    ENV.fetch("JWT_SECRET_KEY")
  end

  private_class_method :secret_key
end