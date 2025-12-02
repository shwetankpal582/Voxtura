FROM coturn/coturn

USER root

# Create directory for logs
RUN mkdir -p /var/log/turnserver && chown -R turnserver:turnserver /var/log/turnserver

# Copy config file
COPY turnserver.conf /etc/coturn/turnserver.conf

USER turnserver

CMD ["-c", "/etc/coturn/turnserver.conf"]
