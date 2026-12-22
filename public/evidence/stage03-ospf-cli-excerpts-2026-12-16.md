# Stage 03 OSPF CLI excerpts

Source: operator-pasted Packet Tracer CLI output received and archived 2026-12-16 12:25 UTC (15:25 Asia/Riyadh). This is the archive time, not the original collection time. The original collection time was not recorded. The `show clock` readings below were supplied later and must not be treated as timestamps of the neighbor and route outputs. Excerpts were collected sequentially. No authentication keys are included.

## FAR-R1

```text
FAR-R1#show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
5.5.5.5           1   FULL/DR         00:00:35    10.20.255.14    GigabitEthernet0/1
2.2.2.2           0   FULL/  -        00:00:35    10.20.255.2     Serial0/2/0
3.3.3.3           0   FULL/  -        00:00:35    10.20.255.6     Serial0/2/1
4.4.4.4           0   FULL/  -        00:00:35    10.20.255.10    Serial0/3/0
FAR-R1#show ip route ospf
O       10.20.20.48 [110/65] via 10.20.255.2, 00:05:30, Serial0/2/0
O       10.20.30.32 [110/65] via 10.20.255.6, 00:05:30, Serial0/2/1
O       10.20.40.24 [110/65] via 10.20.255.10, 00:05:30, Serial0/3/0
O*E2 0.0.0.0/0 [110/1] via 10.20.255.14, 00:04:55, GigabitEthernet0/1
FAR-R1#show ip ospf interface GigabitEthernet0/1
  Message digest authentication enabled
    Youngest key id is 1
FAR-R1#show ip ospf interface Serial0/2/0
  Message digest authentication enabled
    Youngest key id is 1
FAR-R1#show ip ospf interface Serial0/2/1
  Message digest authentication enabled
    Youngest key id is 1
FAR-R1#show ip ospf interface Serial0/3/0
  Message digest authentication enabled
    Youngest key id is 1
```

## FAR-EDGE

```text
FAR-EDGE#show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
1.1.1.1           1   FULL/BDR        00:00:30    10.20.255.13    GigabitEthernet0/0
FAR-EDGE#show ip route ospf
O       10.20.10.72 [110/2] via 10.20.255.13, 00:01:17, GigabitEthernet0/0
O       10.20.20.48 [110/66] via 10.20.255.13, 00:01:17, GigabitEthernet0/0
O       10.20.30.32 [110/66] via 10.20.255.13, 00:01:17, GigabitEthernet0/0
O       10.20.40.24 [110/66] via 10.20.255.13, 00:01:17, GigabitEthernet0/0
O       10.20.255.0 [110/65] via 10.20.255.13, 00:01:17, GigabitEthernet0/0
O       10.20.255.4 [110/65] via 10.20.255.13, 00:01:17, GigabitEthernet0/0
O       10.20.255.8 [110/65] via 10.20.255.13, 00:01:17, GigabitEthernet0/0
FAR-EDGE#show ip ospf interface GigabitEthernet0/0
  Message digest authentication enabled
    Youngest key id is 1
FAR-EDGE#show running-config | include ip route
ip route 0.0.0.0 0.0.0.0 203.0.113.1
```

## QRQ-R1

```text
QRQ-R1#show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
1.1.1.1           0   FULL/  -        00:00:36    10.20.255.1     Serial0/0/0
QRQ-R1#show ip route ospf
O       10.20.10.72 [110/65] via 10.20.255.1, 00:03:17, Serial0/0/0
O       10.20.30.32 [110/129] via 10.20.255.1, 00:03:07, Serial0/0/0
O       10.20.40.24 [110/129] via 10.20.255.1, 00:03:07, Serial0/0/0
O       10.20.255.4 [110/128] via 10.20.255.1, 00:03:17, Serial0/0/0
O       10.20.255.8 [110/128] via 10.20.255.1, 00:03:17, Serial0/0/0
O       10.20.255.12 [110/65] via 10.20.255.1, 00:02:37, Serial0/0/0
O*E2 0.0.0.0/0 [110/1] via 10.20.255.1, 00:02:37, Serial0/0/0
QRQ-R1#show ip ospf interface Serial0/0/0
  Message digest authentication enabled
    Youngest key id is 1
```

## MHL-R1

```text
MHL-R1#show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
1.1.1.1           0   FULL/  -        00:00:37    10.20.255.5     Serial0/0/0
MHL-R1#show ip route ospf
O       10.20.10.72 [110/65] via 10.20.255.5, 00:03:43, Serial0/0/0
O       10.20.20.48 [110/129] via 10.20.255.5, 00:03:43, Serial0/0/0
O       10.20.40.24 [110/129] via 10.20.255.5, 00:03:43, Serial0/0/0
O       10.20.255.0 [110/128] via 10.20.255.5, 00:03:43, Serial0/0/0
O       10.20.255.8 [110/128] via 10.20.255.5, 00:03:43, Serial0/0/0
O       10.20.255.12 [110/65] via 10.20.255.5, 00:03:13, Serial0/0/0
O*E2 0.0.0.0/0 [110/1] via 10.20.255.5, 00:03:13, Serial0/0/0
MHL-R1#show ip ospf interface Serial0/0/0
  Message digest authentication enabled
    Youngest key id is 1
```

## MHY-R1

```text
MHY-R1#show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
1.1.1.1           0   FULL/  -        00:00:35    10.20.255.9     Serial0/1/0
MHY-R1#show ip route ospf
O       10.20.10.72 [110/65] via 10.20.255.9, 00:04:14, Serial0/1/0
O       10.20.20.48 [110/129] via 10.20.255.9, 00:04:14, Serial0/1/0
O       10.20.30.32 [110/129] via 10.20.255.9, 00:04:14, Serial0/1/0
O       10.20.255.0 [110/128] via 10.20.255.9, 00:04:14, Serial0/1/0
O       10.20.255.4 [110/128] via 10.20.255.9, 00:04:14, Serial0/1/0
O       10.20.255.12 [110/65] via 10.20.255.9, 00:03:44, Serial0/1/0
O*E2 0.0.0.0/0 [110/1] via 10.20.255.9, 00:03:44, Serial0/1/0
MHY-R1#show ip ospf interface Serial0/1/0
  Message digest authentication enabled
    Youngest key id is 1
```

## Later `show clock` output (not contemporaneous with the excerpts above)

```text
FAR-R1#show clock
*6:45:18.892 UTC Mon Mar 1 1993
FAR-EDGE#show clock
*6:15:7.593 UTC Mon Mar 1 1993
MHY-R1#show clock
*6:4:28.995 UTC Mon Mar 1 1993
QRQ-R1#show clock
*6:5:42.48 UTC Mon Mar 1 1993
MHL-R1#show clock
*6:5:22.519 UTC Mon Mar 1 1993
```
